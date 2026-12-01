import { gradeState } from "../academic-grades";
import { readAcademicRows } from "../services/academics";
import { reconcileAssessments } from "../assessment-identity";
import { assessmentTiming } from "../temporal-context";
import "server-only";
import { reviewCommitments } from "../review-commitments";
import type { SupabaseClient } from "@supabase/supabase-js";
import { addDays, format } from "date-fns";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import { dbError } from "../http";
import { ApiError } from "../auth";
import type { AssistantSource } from "./provider";
export async function reviewContext(
  db: SupabaseClient,
  user: string,
  id: string,
): Promise<AssistantSource[]> {
  const r = await db
    .from("reviews")
    .select(
      "id,period_start,period_end,achievements,obstacles,missed_commitments,decisions,priorities,conversation_summary,completed_at",
    )
    .eq("user_id", user)
    .eq("id", id)
    .maybeSingle();
  dbError(r.error);
  if (!r.data) throw new ApiError(404, "This review is unavailable.");
  const profile = await db
    .from("profiles")
    .select("timezone")
    .eq("user_id", user)
    .maybeSingle();
  dbError(profile.error);
  const zone = profile.data?.timezone || "America/Vancouver";
  const now = new Date();
  const start = r.data.period_start,
    end = format(
      addDays(new Date(r.data.period_end + "T12:00Z"), 1),
      "yyyy-MM-dd",
    ),
    nextEnd = format(addDays(new Date(end + "T12:00Z"), 7), "yyyy-MM-dd");
  const instant = (date: string) =>
    fromZonedTime(date + "T00:00:00", zone).toISOString();
  const [completed, late, previous, allAssessments, courses] =
    await Promise.all([
      db
        .from("tasks")
        .select("id,title,completed_at,actual_minutes")
        .eq("user_id", user)
        .is("deleted_at", null)
        .gte("completed_at", instant(start))
        .lt("completed_at", instant(end))
        .order("completed_at", { ascending: false })
        .limit(8),
      db
        .from("tasks")
        .select("id,title,due_at,due_date,status")
        .eq("user_id", user)
        .is("deleted_at", null)
        .not("status", "in", "(completed,cancelled)")
        .or(
          `due_date.lt.${formatInTimeZone(now, zone, "yyyy-MM-dd")},due_at.lt.${now.toISOString()}`,
        )
        .order("due_date")
        .limit(6),
      db
        .from("reviews")
        .select(
          "period_start,priorities,decisions,missed_commitments,conversation_summary,completed_at",
        )
        .eq("user_id", user)
        .lt("period_start", start)
        .order("period_start", { ascending: false })
        .limit(1),
      readAcademicRows(db, user, "assessments").then(reconcileAssessments),
      db.from("courses").select("id,code").eq("user_id", user).limit(100),
    ]);
  [completed, late, previous, courses].forEach((x) => dbError(x.error));
  const assessments = {
    data: allAssessments.filter((a) => {
      const day = a.due_date
        ? String(a.due_date)
        : a.due_at
          ? formatInTimeZone(new Date(String(a.due_at)), zone, "yyyy-MM-dd")
          : "";
      return day >= start && day < nextEnd;
    }),
  };
  const results = {
    data: allAssessments
      .filter(
        (a) =>
          gradeState({
            earned_score: a.earned_score,
            submission_state: a.submission_state,
          }).mark !== null,
      )
      .sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)))
      .slice(0, 4),
  };
  const clean = (
    rows: Record<string, unknown>[] | null,
  ): Record<string, unknown>[] =>
    (rows ?? [])
      .filter((x) => !String(x.title ?? "").startsWith("[TEST]"))
      .map((x) => ({ ...x, title: String(x.title ?? "").slice(0, 100) }));
  const [projects, goals, milestones] = await Promise.all([
    db
      .from("projects")
      .select("id,name,status,target_date")
      .eq("user_id", user)
      .eq("status", "active")
      .is("archived_at", null)
      .is("deleted_at", null)
      .limit(5),
    db
      .from("goals")
      .select("id,title,status")
      .eq("user_id", user)
      .eq("status", "active")
      .limit(5),
    db
      .from("milestones")
      .select("id,title,status,target_date")
      .eq("user_id", user)
      .order("target_date")
      .limit(5),
  ]);
  [projects, goals, milestones].forEach((r) => dbError(r.error));
  const commitments = await reviewCommitments(db, user, start);
  return [
    {
      id: "review:areas",
      title: "Your connected responsibilities",
      url: "/reviews",
      text: JSON.stringify({
        rule: "Current records, not proof of progress this week. Cover relevant responsibilities beyond academics, one question at a time.",
        projects: (projects.data ?? [])
          .filter((p) => !p.name.startsWith("[TEST]"))
          .slice(0, 3)
          .map((p) => ({ name: p.name.slice(0, 70), status: p.status })),
        goals: clean(goals.data)
          .slice(0, 3)
          .map((g) => g.title),
        milestones: clean(milestones.data)
          .slice(0, 3)
          .map((m) => ({
            title: m.title,
            status: m.status,
            due: m.target_date,
          })),
      }),
    },
    ...(commitments.items.length
      ? [
          {
            id: "review:approved_commitments",
            title: "Owner-approved task commitments",
            url: "/reviews",
            text: JSON.stringify({
              rule: "Current task state, not historical proof. Ask about open carried commitments before adding new work.",
              incomplete: commitments.incomplete,
              commitments: commitments.items.slice(0, 12).map((x) => ({
                task_id: x.task.id,
                title: x.task.title.slice(0, 100),
                status: x.task.status,
                approved_week: x.week,
                carried: x.carried,
              })),
            }),
          },
        ]
      : []),
    {
      id: "review:week",
      title: "Selected weekly review",
      url: "/reviews",
      text: JSON.stringify({
        week_start: start,
        week_end: r.data.period_end,
        as_of: now.toISOString(),
        local_today: formatInTimeZone(now, zone, "yyyy-MM-dd"),
        timezone: zone,
        temporal_rule:
          "Past scheduled dates are reflection topics, not proof of completion. Upcoming dates are preparation topics. Owner-reported completion is not a verified grade.",
        rule: "Ask one focused question per turn. Never treat deadlines as completion or study as mastery. New commitments require owner approval.",
        owner_notes: {
          achievements: r.data.achievements.slice(0, 200),
          obstacles: r.data.obstacles.slice(0, 200),
          priorities: r.data.priorities.slice(0, 200),
          reviewed_reflection: (r.data.conversation_summary ?? "").slice(
            0,
            250,
          ),
        },
      }),
    },
    {
      id: "review:evidence",
      title: "Recorded work and deadlines",
      url: "/reviews",
      text: JSON.stringify({
        coverage:
          "Bounded examples, not total counts. No grades or mastery inferred.",
        completed_in_selected_week: clean(completed.data)
          .slice(0, 3)
          .map((x) => ({ title: x.title, actual_minutes: x.actual_minutes })),
        currently_overdue_as_of: formatInTimeZone(now, zone, "yyyy-MM-dd"),
        overdue: clean(late.data)
          .slice(0, 3)
          .map((x) => ({ title: x.title, due: x.due_at ?? x.due_date })),
        undated_open_assessments: allAssessments
          .filter(
            (a) =>
              !a.due_at &&
              !a.due_date &&
              !String(a.title ?? "").startsWith("[TEST]") &&
              gradeState({
                earned_score: a.earned_score,
                submission_state: a.submission_state,
              }).mark === null,
          )
          .slice(0, 10)
          .map((a) => ({
            course:
              courses.data?.find((c) => c.id === a.course_id)?.code ??
              "Unknown course",
            title: String(a.title ?? "").slice(0, 100),
            date: "date not set in Canvas",
          })),
        review_and_next_week_assessments: [...clean(assessments.data)]
          .slice(0, 3)
          .map((x) => ({
            title: x.title,
            due: x.due_at ?? x.due_date,
            verification: x.verification_status,
            status: gradeState(x).status,
            temporal_status: assessmentTiming(
              {
                due_at: x.due_at as string | null,
                due_date: x.due_date as string | null,
              },
              now,
              zone,
            ),
          })),
      }),
    },
    {
      id: "review:results",
      title: "Current recorded assessment results",
      url: "/areas/academics",
      text: JSON.stringify({
        coverage:
          "Current recorded results; return dates unavailable. Missing scores are unknown, not zero. Do not infer complete weighted grades.",
        results: (results.data ?? []).map((r) => ({
          course:
            courses.data?.find((c) => c.id === r.course_id)?.code ??
            "Unknown course",
          title: r.title,
          earned: gradeState({
            earned_score: r.earned_score,
            submission_state: r.submission_state,
          }).mark,
          maximum: r.maximum_score,
          unit: r.score_unit,
          verification: r.verification_status,
          status: gradeState({
            earned_score: r.earned_score,
            submission_state: r.submission_state,
          }).status,
        })),
      }),
    },
    {
      id: "review:carry",
      title: "Previous review commitments",
      url: "/reviews",
      text: JSON.stringify(
        previous.data?.[0]
          ? {
              week: previous.data[0].period_start,
              completed_at: previous.data[0].completed_at,
              priorities: previous.data[0].priorities.slice(0, 300),
              decisions: previous.data[0].decisions.slice(0, 200),
              missed_commitments: previous.data[0].missed_commitments.slice(
                0,
                200,
              ),
              reviewed_summary: (
                previous.data[0].conversation_summary ?? ""
              ).slice(0, 400),
            }
          : { state: "No previous review recorded" },
      ),
    },
  ];
}

/** Owner-reviewed reflections are context, not independently verified outcomes. */
export async function savedReviewContext(
  db: SupabaseClient,
  user: string,
): Promise<AssistantSource[]> {
  const r = await db
    .from("reviews")
    .select(
      "id,period_start,period_end,completed_at,achievements,missed_commitments,decisions,priorities,conversation_summary",
    )
    .eq("user_id", user)
    .not("completed_at", "is", null)
    .order("period_start", { ascending: false })
    .limit(1)
    .maybeSingle();
  dbError(r.error);
  if (!r.data) return [];
  return [
    {
      id: `review:saved:${r.data.id}`,
      title: `Owner-reviewed week of ${r.data.period_start}`,
      url: "/reviews",
      trust: "owner_reflection_not_independent_evidence",
      text: JSON.stringify({
        week: r.data.period_start,
        completed_at: r.data.completed_at,
        owner_reviewed_summary: (r.data.conversation_summary ?? "").slice(
          0,
          500,
        ),
        achievements: r.data.achievements.slice(0, 150),
        missed_commitments: r.data.missed_commitments.slice(0, 150),
        decisions: r.data.decisions.slice(0, 150),
        priorities: r.data.priorities.slice(0, 200),
        coverage:
          "Owner reflection, possibly AI-assisted; not proof that suggested commitments were completed.",
      }),
    },
  ];
}
