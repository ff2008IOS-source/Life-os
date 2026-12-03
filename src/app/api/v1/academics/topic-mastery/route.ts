import { NextResponse } from "next/server";
import { z } from "zod";
import { authorized, ApiError } from "@/lib/auth";
import { checkMutation, dbError, failure, readJson } from "@/lib/http";

/** Set how well you know study topics after a session (or undo it). */
export async function POST(request: Request) {
  try {
    checkMutation(request);
    const { db, user } = await authorized();
    const x = z
      .object({
        topics: z
          .array(
            z.object({
              topic_id: z.uuid(),
              mastery: z.enum([
                "unstudied",
                "practicing",
                "needs_review",
                "mastered",
              ]),
            }),
          )
          .min(1)
          .max(100),
      })
      .strict()
      .parse(await readJson(request));
    const saved: { id: string; mastery: string }[] = [];
    for (const t of x.topics) {
      const r = await db
        .from("study_topics")
        .update({ mastery: t.mastery })
        .eq("user_id", user.id)
        .eq("id", t.topic_id)
        .select("id,mastery")
        .maybeSingle();
      dbError(r.error);
      if (!r.data) throw new ApiError(404, "That topic wasn't found.");
      saved.push(r.data);
    }
    return NextResponse.json({ ok: true, topics: saved });
  } catch (e) {
    return failure(e);
  }
}
