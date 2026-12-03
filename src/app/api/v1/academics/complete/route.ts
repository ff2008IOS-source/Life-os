import { NextResponse } from "next/server";
import { z } from "zod";
import { authorized, ApiError } from "@/lib/auth";
import { checkMutation, dbError, failure, readJson } from "@/lib/http";

/** Mark coursework done that Canvas gives no way to submit (or undo it). */
export async function POST(request: Request) {
  try {
    checkMutation(request);
    const { db, user } = await authorized();
    const x = z
      .object({ assessment_id: z.uuid(), done: z.boolean() })
      .strict()
      .parse(await readJson(request));
    const target = await db
      .from("assessments")
      .select("id,course_id,title")
      .eq("user_id", user.id)
      .eq("id", x.assessment_id)
      .maybeSingle();
    dbError(target.error);
    if (!target.data) throw new ApiError(404, "That assessment wasn't found.");
    // Canvas sometimes lists the same work twice ("Research Participation"
    // and "Research Participation (sign up before the end of term)"): done
    // is done for both.
    const siblings = await db
      .from("assessments")
      .select("id,title")
      .eq("user_id", user.id)
      .eq("course_id", target.data.course_id);
    dbError(siblings.error);
    const ids = (siblings.data ?? [])
      .filter((a) => sameWork(a.title, target.data!.title))
      .map((a) => a.id);
    const at = x.done ? new Date().toISOString() : null;
    const r = await db
      .from("assessments")
      .update({ owner_completed_at: at })
      .eq("user_id", user.id)
      .in("id", ids.length ? ids : [x.assessment_id]);
    dbError(r.error);
    return NextResponse.json({
      ok: true,
      owner_completed_at: at,
      ids,
    });
  } catch (e) {
    return failure(e);
  }
}

const norm = (t: string) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
/** The same title, or one is the other plus a parenthetical note. */
function sameWork(a: string, b: string) {
  const x = norm(a.replace(/\s*\(.*$/, "")),
    y = norm(b.replace(/\s*\(.*$/, ""));
  return !!x && x === y;
}
