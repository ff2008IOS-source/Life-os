import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { fromZonedTime } from "date-fns-tz";
import { dbError } from "../http";
import type { AssistantSource } from "./provider";
import { STAGES } from "./debrief";

/**
 * What the debrief's stages need beyond the academic review: study time by
 * course, career records, networking, and where this review left off.
 */
export async function debriefContext(
  db: SupabaseClient,
  user: string,
  review: {
    id: string;
    period_start: string;
    period_end: string;
    details?: unknown;
  },
  zone: string,
): Promise<AssistantSource[]> {
  const from = fromZonedTime(
    review.period_start + "T00:00:00",
    zone,
  ).toISOString();
  const to = fromZonedTime(review.period_end + "T23:59:59", zone).toISOString();
  const [sessions, courses, career, contacts, talks] = await Promise.all([
    db
      .from("study_sessions")
      .select("course_id,actual_minutes,start_at,end_at,notes,created_at")
      .eq("user_id", user)
      .gte("created_at", from)
      .lte("created_at", to)
      .limit(200),
    db.from("courses").select("id,code").eq("user_id", user).limit(100),
    db
      .from("career_entries")
      .select("kind,title,status,due_date,details,updated_at")
      .eq("user_id", user)
      .is("archived_at", null)
      .order("updated_at", { ascending: false })
      .limit(60),
    db
      .from("contacts")
      .select("id,name,organization,role,next_follow_up_date,last_contact_at")
      .eq("user_id", user)
      .is("archived_at", null)
      .limit(300),
    db
      .from("contact_interactions")
      .select("contact_id,occurred_on,summary")
      .eq("user_id", user)
      .gte("occurred_on", review.period_start)
      .lte("occurred_on", review.period_end)
      .limit(50),
  ]);
  for (const r of [sessions, courses, career, contacts, talks])
    dbError(r.error);
  const code = (id: string) =>
    courses.data?.find((c) => c.id === id)?.code ?? "Unknown course";
  const minutes = new Map<string, number>();
  for (const s of sessions.data ?? []) {
    const m =
      s.actual_minutes ??
      (s.start_at && s.end_at
        ? Math.round((Date.parse(s.end_at) - Date.parse(s.start_at)) / 60000)
        : 0);
    minutes.set(code(s.course_id), (minutes.get(code(s.course_id)) ?? 0) + m);
  }
  const today = review.period_end;
  const name = (id: string) =>
    contacts.data?.find((c) => c.id === id)?.name ?? "Someone";
  const details = (review.details ?? {}) as {
    debrief?: { stage?: number; record?: unknown };
  };
  const clean = (t: string) => !t.startsWith("[TEST]");
  return [
    {
      id: "debrief:progress",
      title: "Where this review is",
      url: "/reviews",
      text: JSON.stringify({
        stages: STAGES.map((s) => `${s.n} ${s.title}`),
        current_stage: details.debrief?.stage ?? 1,
        record_so_far: details.debrief?.record ?? {},
        rule: "Continue from current_stage; don't re-ask what record_so_far already settles.",
      }),
    },
    {
      id: "debrief:study_time",
      title: "Study time logged this week, by course",
      url: "/areas/academics",
      text: JSON.stringify({
        coverage:
          "Only sessions the owner logged; time is not proof of understanding.",
        minutes_by_course: Object.fromEntries(minutes),
        sessions: (sessions.data ?? []).slice(0, 12).map((s) => ({
          course: code(s.course_id),
          minutes: s.actual_minutes,
          notes: String(s.notes ?? "").slice(0, 160),
        })),
      }),
    },
    {
      id: "debrief:career",
      title: "Career records (roadmap, skills, applications, portfolio)",
      url: "/areas/career",
      text: JSON.stringify(
        (career.data ?? [])
          .filter((c) => clean(c.title))
          .slice(0, 40)
          .map((c) => ({
            kind: c.kind,
            title: c.title.slice(0, 140),
            status: c.status,
            due: c.due_date,
            updated: String(c.updated_at).slice(0, 10),
          })),
      ),
    },
    {
      id: "debrief:networking",
      title: "Networking: follow-ups and this week's conversations",
      url: "/growth",
      text: JSON.stringify({
        follow_ups_due: (contacts.data ?? [])
          .filter(
            (c) =>
              clean(c.name) &&
              c.next_follow_up_date &&
              c.next_follow_up_date <= today,
          )
          .slice(0, 12)
          .map((c) => ({
            name: c.name,
            organization: c.organization,
            due: c.next_follow_up_date,
            last_contact: c.last_contact_at?.slice(0, 10) ?? null,
          })),
        conversations_this_week: (talks.data ?? []).map((t) => ({
          with: name(t.contact_id),
          on: t.occurred_on,
          summary: t.summary.slice(0, 200),
        })),
        people_tracked: contacts.data?.length ?? 0,
      }),
    },
  ];
}
