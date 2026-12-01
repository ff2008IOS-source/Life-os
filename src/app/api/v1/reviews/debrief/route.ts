import { NextResponse } from "next/server";
import { z } from "zod";
import { authorized, ApiError } from "@/lib/auth";
import { checkMutation, dbError, failure, readJson } from "@/lib/http";
import { requireSundayReview } from "@/lib/review-access";
import { taskInput } from "@/lib/schemas";
import { debriefRecord, recordToReview } from "@/lib/assistant/debrief";

/**
 * Finish and save the weekly debrief. The review is complete only when its
 * records are saved: approved actions become tasks (scheduled by Life OS's
 * planner when they have estimates), the review fields and record are
 * written, and both are read back before reporting success.
 */
export async function POST(request: Request) {
  try {
    checkMutation(request);
    const { db, user } = await authorized();
    const x = z
      .object({
        review_id: z.uuid(),
        approve: z.array(z.number().int().min(0).max(7)).max(8),
      })
      .strict()
      .parse(await readJson(request));
    const found = await db
      .from("reviews")
      .select("id,period_start,period_end,details,completed_at")
      .eq("user_id", user.id)
      .eq("id", x.review_id)
      .maybeSingle();
    dbError(found.error);
    if (!found.data) throw new ApiError(404, "Review not found.");
    const review = found.data;
    await requireSundayReview(
      db,
      user.id,
      review.period_start,
      review.period_end,
    );
    const details = (review.details ?? {}) as Record<string, unknown>;
    const debrief = (details.debrief ?? {}) as {
      record?: unknown;
      saved?: { tasks?: { id: string; title: string }[] };
    };
    const parsed = debriefRecord.safeParse(debrief.record ?? {});
    if (!parsed.success)
      throw new ApiError(422, "This review's record couldn't be read.");
    const record = parsed.data;
    const nextMonday = (() => {
      const d = new Date(review.period_end + "T12:00:00Z");
      d.setUTCDate(d.getUTCDate() + 1);
      return d.toISOString().slice(0, 10);
    })();
    // Tasks already created by an earlier save aren't created twice.
    const already = new Set(
      (debrief.saved?.tasks ?? []).map((t) => t.title.toLowerCase()),
    );
    const actions = (record.actions ?? []).filter((_, i) =>
      x.approve.includes(i),
    );
    const created: { id: string; title: string }[] = [
      ...(debrief.saved?.tasks ?? []),
    ];
    for (const a of actions) {
      if (already.has(a.title.toLowerCase())) continue;
      const values = taskInput.parse({
        title: a.title.slice(0, 200),
        description: `From your weekly review of ${review.period_start}.`,
        status: "planned",
        due_date: a.due ?? null,
        estimated_minutes: a.minutes ?? null,
        scheduling_mode: a.minutes ? "eligible" : "manual",
      });
      const r = await db
        .from("tasks")
        .insert({ ...values, user_id: user.id })
        .select("id,title")
        .single();
      dbError(r.error);
      if (r.data) created.push(r.data);
    }
    const fields = recordToReview(record);
    const saved = await db
      .from("reviews")
      .update({
        ...fields,
        completed_at: review.completed_at ?? new Date().toISOString(),
        details: {
          ...details,
          picks: (record.priorities ?? []).map((p) => p.title),
          picks_for: nextMonday,
          debrief: {
            ...debrief,
            finished: true,
            saved: {
              at: new Date().toISOString(),
              tasks: created,
            },
          },
        },
      })
      .eq("user_id", user.id)
      .eq("id", review.id)
      .select("id,completed_at")
      .maybeSingle();
    dbError(saved.error);
    // Verify before saying it's saved.
    const ids = created.map((t) => t.id);
    const check = ids.length
      ? await db.from("tasks").select("id").eq("user_id", user.id).in("id", ids)
      : { data: [], error: null };
    dbError(check.error);
    const verified =
      !!saved.data?.completed_at && (check.data?.length ?? 0) === ids.length;
    if (!verified)
      throw new ApiError(
        500,
        "The review couldn't be confirmed as saved. Nothing is reported as done; try again.",
      );
    return NextResponse.json({
      saved: true,
      completed_at: saved.data!.completed_at,
      tasks: created,
      priorities: record.priorities ?? [],
    });
  } catch (e) {
    return failure(e);
  }
}
