import { daysUntil, isAhead, isExam, moment } from "./assessment-lifecycle";
import { formatInTimeZone } from "date-fns-tz";
import { deadlineInstant, TIMEZONE } from "./dates";
export const NOTIFICATION_CATEGORIES = [
  "deadlines",
  "integration",
  "weekly_review",
  "conflicts",
] as const;
export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];
export function quietNow(now: Date, start: string | null, end: string | null) {
  if (!start || !end) return false;
  const time = formatInTimeZone(now, TIMEZONE, "HH:mm:ss");
  return start <= end
    ? time >= start && time < end
    : time >= start || time < end;
}
export function deadlineReminder(
  task: {
    id: string;
    title: string;
    due_at: string | null;
    due_date: string | null;
  },
  now: Date,
) {
  const due = deadlineInstant(task);
  if (!due) return null;
  const minutes = (due.getTime() - now.getTime()) / 60000;
  if (minutes > 1440 || minutes < -1440) return null;
  const window =
    minutes < 0 ? "overdue" : minutes <= 120 ? "two_hours" : "tomorrow";
  return {
    category: "deadlines" as const,
    title:
      window === "overdue"
        ? "A task is overdue"
        : window === "two_hours"
          ? "A deadline is approaching"
          : "A task is due within 24 hours",
    body: task.title,
    deduplication_key: `deadline:${task.id}:${due.toISOString()}:${window}`,
  };
}
/**
 * An exam or assignment coming up: one notice two days out and one two hours
 * before. Nothing once it has a mark, is handed in, or you ticked it done.
 */
export function assessmentReminder(
  a: {
    id: string;
    title: string;
    code?: string | null;
    due_at: string | null;
    due_date: string | null;
    earned_score?: number | null;
    submission_state?: string | null;
    owner_completed_at?: string | null;
    dropped?: boolean | null;
  },
  now: Date,
) {
  if (
    a.dropped ||
    a.earned_score != null ||
    a.owner_completed_at ||
    ["submitted", "returned", "excused"].includes(a.submission_state ?? "")
  )
    return null;
  const name = a.code ? `${a.code} · ${a.title}` : a.title;
  // Exams are written, not handed in: no "due" reminders, and nothing once
  // the exam is over. A date-only exam never gets an invented "2 hours" one.
  if (isExam(a.title)) {
    if (!isAhead(a, now)) return null;
    const m = moment(a)!;
    const days = daysUntil(a, now)!;
    const minutes = (m.at - now.getTime()) / 60000;
    const window =
      m.timed && minutes > 0 && minutes <= 120
        ? "exam_two_hours"
        : // Date-only: the time isn't known, so only a morning nudge;
          // later in the day it may well be written already.
          days === 0 &&
            (m.timed ||
              Number(formatInTimeZone(now, TIMEZONE, "H")) < 12)
          ? "exam_today"
          : days === 1
            ? "exam_tomorrow"
            : null;
    if (!window) return null;
    return {
      category: "deadlines" as const,
      title:
        window === "exam_two_hours"
          ? "Exam in under 2 hours"
          : window === "exam_today"
            ? "Exam today"
            : "Exam tomorrow",
      body: name,
      // Keyed to the date, so a rescheduled exam gets fresh reminders.
      deduplication_key: `assessment:${a.id}:${m.day}:${m.at}:${window}`,
    };
  }
  const due = deadlineInstant(a);
  if (!due) return null;
  const minutes = (due.getTime() - now.getTime()) / 60000;
  if (minutes < 0 || minutes > 2880) return null;
  const window = minutes <= 120 ? "two_hours" : "two_days";
  return {
    category: "deadlines" as const,
    title: window === "two_hours" ? "Due in under 2 hours" : "Due in 2 days",
    body: name,
    deduplication_key: `assessment:${a.id}:${due.toISOString()}:${window}`,
  };
}
export function validPushEndpoint(value: string) {
  try {
    const u = new URL(value);
    return (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      !u.port &&
      [
        "fcm.googleapis.com",
        "updates.push.services.mozilla.com",
        "web.push.apple.com",
      ].includes(u.hostname) &&
      u.pathname.length > 1
    );
  } catch {
    return false;
  }
}
