import { NextResponse } from "next/server";
import { loggedAi } from "@/lib/ai/usage-log";
import { z } from "zod";
import { formatInTimeZone } from "date-fns-tz";
import { authorized, ApiError } from "@/lib/auth";
import { checkMutation, failure, readJson } from "@/lib/http";
import { GEMINI_MODEL } from "@/lib/assistant/gemini";
import { providerRetrySeconds } from "@/lib/assistant/provider";
import {
  chatRequest,
  linkedInSearch,
  parseChat,
  parseResearch,
  researchReply,
  researchRequest,
  type OwnerContext,
} from "@/lib/assistant/people-prep";

export const maxDuration = 90;

const personSchema = z.object({
  name: z.string().trim().min(1).max(120),
  organization: z.string().max(200).nullish(),
  role: z.string().max(200).nullish(),
  how_met: z.string().max(500).nullish(),
  context: z.string().max(1000).nullish(),
  notes: z.string().max(8000).nullish(),
});
const body = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("research"), person: personSchema }).strict(),
  z
    .object({
      mode: z.literal("chat"),
      person: personSchema,
      research: researchReply.nullable().default(null),
      turns: z
        .array(
          z.object({
            role: z.enum(["user", "model"]),
            text: z.string().max(8000),
          }),
        )
        .max(40)
        .default([]),
      message: z.string().trim().min(1).max(4000),
    })
    .strict(),
]);

async function gemini(request: unknown) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new ApiError(503, "Gemini isn't set up yet.");
  let r: Response;
  try {
    r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`,
      {
        method: "POST",
        headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
        body: JSON.stringify(request),
        signal: AbortSignal.timeout(80_000),
        redirect: "error",
        cache: "no-store",
      },
    );
  } catch {
    throw new ApiError(504, "Gemini didn't respond in time. Try again.");
  }
  if (r.status === 429) {
    const wait = providerRetrySeconds(r.headers);
    throw new ApiError(
      429,
      `Gemini's free allowance is used up for now${wait ? `; try again in about ${Math.ceil(wait / 60)} min` : ""}.`,
    );
  }
  if (!r.ok) throw new ApiError(502, "Gemini couldn't complete this request.");
  return r.json();
}

/** What the owner is working toward, so talking points find real common ground. */
async function ownerContext(
  db: Awaited<ReturnType<typeof authorized>>["db"],
  user: string,
): Promise<OwnerContext> {
  const [goals, career] = await Promise.all([
    db
      .from("goals")
      .select("title")
      .eq("user_id", user)
      .eq("status", "active")
      .limit(15),
    db
      .from("career_entries")
      .select("kind,title,status")
      .eq("user_id", user)
      .is("archived_at", null)
      .limit(200),
  ]);
  const real = (t: unknown) =>
    typeof t === "string" && t.trim() && !t.startsWith("[TEST]");
  const open = (s: unknown) =>
    !/^(complete|completed|done|cancelled|canceled|archived)$/i.test(
      String(s ?? "").trim(),
    );
  const rows = (career.data ?? []).filter(
    (c) => real(c.title) && open(c.status),
  );
  const of = (kind: string, n: number) =>
    rows
      .filter((c) => c.kind === kind)
      .map((c) => String(c.title).slice(0, 160))
      .slice(0, n);
  return {
    goals: (goals.data ?? [])
      .map((g) => g.title)
      .filter(real)
      .map((t) => String(t).slice(0, 160)),
    career: of("career_goal", 15),
    skills: of("skill", 10),
    targets: of("application_target", 12),
  };
}

/** Research someone before meeting them, or talk it through to fill in their card. */
export async function POST(request: Request) {
  try {
    checkMutation(request);
    const { db, user } = await authorized();
    const x = body.parse(await readJson(request, 120_000));
    const owner = await ownerContext(db, user.id);
    if (x.mode === "research") {
      const found = parseResearch(
        await loggedAi(user.id, "people_research", "gemini", () =>
          gemini(researchRequest(x.person, owner)),
        ),
      );
      if (!found)
        throw new ApiError(
          502,
          "Gemini's research came back incomplete. Nothing was saved; try again.",
        );
      return NextResponse.json({
        ...found,
        linkedin_search: linkedInSearch(x.person),
        model: GEMINI_MODEL,
      });
    }
    const today = formatInTimeZone(
      new Date(),
      "America/Vancouver",
      "yyyy-MM-dd",
    );
    const reply = parseChat(
      await loggedAi(user.id, "people_chat", "gemini", () =>
        gemini(
          chatRequest(x.person, owner, x.research, x.turns, x.message, today),
        ),
      ),
    );
    if (!reply)
      throw new ApiError(
        502,
        "Gemini returned an answer Life OS couldn't read. Try again.",
      );
    return NextResponse.json({ reply });
  } catch (e) {
    return failure(e);
  }
}
