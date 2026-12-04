import { NextResponse } from "next/server";
import { z } from "zod";
import { authorized, ApiError } from "@/lib/auth";
import { checkMutation, dbError, failure, readJson } from "@/lib/http";
import { PREFERENCE_KEYS } from "@/lib/preferences";

/**
 * Saves one display preference to the account. Each key is checked, so
 * only known, small values are stored.
 */
const input = z
  .object({ key: z.enum(PREFERENCE_KEYS), value: z.unknown() })
  .strict();

const shapes: Record<(typeof PREFERENCE_KEYS)[number], z.ZodType> = {
  calendar_view: z.enum(["day", "week", "month", "agenda"]),
  calendar_hidden: z.array(z.uuid()).max(100),
  calendar_kind: z.enum(["all", "commitments", "sessions", "deadlines"]),
  calendar_group: z.boolean(),
  technical_details: z.boolean(),
  sidebar_collapsed: z.boolean(),
  today_skips: z
    .object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      keys: z.array(z.string().max(300)).max(300),
    })
    .strict(),
  // A running study timer follows you between devices.
  study_timer: z
    .object({
      started_at: z.iso.datetime({ offset: true }),
      paused_at: z.iso.datetime({ offset: true }).nullable(),
      paused_ms: z.number().int().min(0).max(86_400_000),
      // Started from a task ("Start" on Today): the time is logged to it.
      task_id: z.uuid().optional(),
      task_title: z.string().max(500).optional(),
    })
    .strict()
    .nullable(),
  // The day the birthday takeover was last shown, so it shows once.
  birthday_seen: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
};

export async function PATCH(request: Request) {
  try {
    checkMutation(request);
    const { db } = await authorized();
    const x = input.parse(await readJson(request));
    const value = shapes[x.key].parse(x.value);
    const r = await db.rpc("set_ui_preference", {
      p_key: x.key,
      p_value: value,
    });
    dbError(r.error);
    if (r.data === null) throw new ApiError(404, "Profile not found.");
    const next = r.data;
    return NextResponse.json({ ui_preferences: next });
  } catch (e) {
    return failure(e);
  }
}
