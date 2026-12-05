/**
 * One answer, everywhere, to "is this assessment still ahead of me?".
 *
 * Today, School, the study timer, reminders and search all ask it, and they
 * used to answer it differently (a one-hour grace period here, a fixed
 * UTC−07:00 there, noon UTC somewhere else). That is how a written exam
 * could still read "0 days until ECON 115 Exam 3".
 *
 * Rules:
 * - Dates are Vancouver dates. A date-only entry means "that day": it is
 *   "today" for the whole day and over once the day ends. No time is made up.
 * - A timed entry (Canvas due_at, or a matching calendar event) is over once
 *   that time has passed.
 * - An exam is over (written) as soon as it is graded, marked written, or its
 *   verified time has passed, even while the grade is pending.
 * - Coursework you hand in is different: when its time passes without a
 *   submission it is overdue, not done, and it stays visible as overdue.
 */
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

export const ZONE = "America/Vancouver";

/** Exams, midterms, finals and tests: written in a room, not handed in. */
export const EXAM =
  /\b(?:final(?:\s+exam)?|exam|midterm|mid-term|knowledge\s+test|test)\b/i;
/** Titles that mention an exam but are prep or paperwork for one. */
export const NOT_AN_EXAM =
  /\b(make-?ups?|practice|mock|warm-?up|prep|review|solutions?|answer key|retrieval|kit|reflection|survey|wrapper)\b/i;

export function isExam(title: unknown) {
  const t = String(title ?? "");
  return EXAM.test(t) && !NOT_AN_EXAM.test(t);
}

const DONE_STATES = ["submitted", "returned", "excused", "graded", "completed"];

export type LifecycleInput = {
  title?: unknown;
  due_at?: string | null;
  due_date?: string | null;
  submission_state?: unknown;
  earned_score?: unknown;
  owner_completed_at?: string | null;
  dropped?: unknown;
  /** From a matching calendar event when the record has only a date. */
  starts_at?: string | null;
  ends_at?: string | null;
};

export const localDay = (ms: number | Date, zone = ZONE) =>
  formatInTimeZone(ms, zone, "yyyy-MM-dd");

function dayDiff(from: string, to: string) {
  return Math.round(
    (Date.parse(to + "T12:00:00Z") - Date.parse(from + "T12:00:00Z")) /
      86400000,
  );
}

/**
 * When it happens. `at` is the instant to sort by and to count down to;
 * `end` is the instant it is over (null until the day has ended for a
 * date-only entry, which is checked by `day`).
 */
export function moment(a: LifecycleInput, zone = ZONE) {
  const end = a.ends_at ?? a.due_at ?? null;
  if (end) {
    const endMs = Date.parse(end);
    const startMs = a.starts_at ? Date.parse(a.starts_at) : null;
    return {
      at: startMs ?? endMs,
      start: startMs,
      end: endMs,
      day: localDay(startMs ?? endMs, zone),
      timed: true,
    };
  }
  if (a.due_date)
    return {
      // Sorting and "due by" for coursework: the end of that day.
      at: fromZonedTime(a.due_date + "T23:59:00", zone).getTime(),
      start: null,
      end: null,
      day: a.due_date,
      timed: false,
    };
  return null;
}

/** Graded, handed in, excused or marked done/written by you. */
export function isSettled(a: LifecycleInput) {
  return (
    !!a.owner_completed_at ||
    (a.earned_score !== null &&
      a.earned_score !== undefined &&
      a.earned_score !== "" &&
      Number.isFinite(Number(a.earned_score))) ||
    DONE_STATES.includes(String(a.submission_state ?? ""))
  );
}

/** Its verified time (or, for a date-only entry, its whole day) has passed. */
export function hasPassed(a: LifecycleInput, now: Date, zone = ZONE) {
  const m = moment(a, zone);
  if (!m) return false;
  if (m.end !== null) return now.getTime() >= m.end;
  return localDay(now, zone) > m.day;
}

export type Phase =
  /** Still ahead (a later day). */
  | "upcoming"
  /** Happening today and not over yet. */
  | "today"
  /** An exam that has been written; the grade may still be pending. */
  | "written"
  /** Handed in, graded or marked done. */
  | "done"
  /** Coursework whose time passed with nothing handed in. */
  | "overdue"
  /** No date at all. */
  | "undated";

export function phase(a: LifecycleInput, now: Date, zone = ZONE): Phase {
  const exam = isExam(a.title);
  if (isSettled(a)) return exam ? "written" : "done";
  const m = moment(a, zone);
  if (!m) return "undated";
  if (hasPassed(a, now, zone)) return exam ? "written" : "overdue";
  return m.day === localDay(now, zone) ? "today" : "upcoming";
}

/** Still ahead: belongs in "coming up" lists, countdowns and reminders. */
export const isAhead = (a: LifecycleInput, now: Date, zone = ZONE) => {
  const p = phase(a, now, zone);
  return p === "today" || p === "upcoming";
};

/** Whole Vancouver days from today to its day (0 = today). */
export function daysUntil(a: LifecycleInput, now: Date, zone = ZONE) {
  const m = moment(a, zone);
  return m ? dayDiff(localDay(now, zone), m.day) : null;
}

/** "Today, 2:00 PM", "Today", "Tomorrow", "In 5 days". */
export function countdown(a: LifecycleInput, now: Date, zone = ZONE) {
  const m = moment(a, zone);
  const n = daysUntil(a, now, zone);
  if (!m || n === null) return null;
  const time = m.timed
    ? formatInTimeZone(m.start ?? m.end ?? m.at, zone, "h:mm a")
    : null;
  if (n <= 0) return time ? `Today, ${time}` : "Today";
  if (n === 1) return time ? `Tomorrow, ${time}` : "Tomorrow";
  return `In ${n} days`;
}

/** The next exam still ahead, soonest first; null when there is none. */
export function nextExam<T extends LifecycleInput>(
  rows: T[],
  now: Date,
  zone = ZONE,
): T | null {
  return (
    rows
      .filter((a) => !a.dropped && isExam(a.title) && isAhead(a, now, zone))
      .sort((x, y) => moment(x, zone)!.at - moment(y, zone)!.at)[0] ?? null
  );
}

type CalendarEvent = {
  title?: string | null;
  start_at?: string | null;
  end_at?: string | null;
};
const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/**
 * Times for date-only exams from your calendar. Canvas wins when it has a
 * time; the calendar only fills in a missing one. An event matches when it
 * is on the exam's day and names both the course ("ECON 115") and the exam
 * ("Exam 3", "Midterm", "Final"). Two matching events with different times
 * are left alone rather than guessed between.
 */
export function withCalendarTimes<
  T extends LifecycleInput & { course?: string | null },
>(
  rows: T[],
  events: CalendarEvent[],
  zone = ZONE,
): (T & { starts_at?: string | null; ends_at?: string | null })[] {
  return rows.map((a) => {
    if (a.due_at || !a.due_date || !a.course || !isExam(a.title)) return a;
    const course = words(a.course);
    const exam = words(String(a.title)).match(
      /\b(final|midterm|mid term|exam \d+|test \d+|midterm \d+|exam|test)\b/,
    )?.[1];
    if (!course || !exam) return a;
    const hits = events.filter(
      (e) =>
        e.start_at &&
        e.end_at &&
        localDay(Date.parse(e.start_at), zone) === a.due_date &&
        words(e.title ?? "").includes(course) &&
        words(e.title ?? "").includes(exam),
    );
    const distinct = new Set(hits.map((e) => `${e.start_at}|${e.end_at}`));
    if (distinct.size !== 1) return a;
    return { ...a, starts_at: hits[0].start_at, ends_at: hits[0].end_at };
  });
}

/**
 * The calendar and the record disagree about the day of the same exam:
 * both are shown with their sources instead of one silently winning.
 */
export function dateConflict(
  a: LifecycleInput & { course?: string | null },
  events: CalendarEvent[],
  source: string,
  zone = ZONE,
) {
  const m = moment(a, zone);
  if (!m || !a.course || !isExam(a.title)) return null;
  const course = words(a.course);
  const exam = words(String(a.title)).match(
    /\b(final|midterm \d+|exam \d+|test \d+)\b/,
  )?.[1];
  if (!exam) return null;
  const other = events.find(
    (e) =>
      e.start_at &&
      words(e.title ?? "").includes(course) &&
      words(e.title ?? "").includes(exam) &&
      localDay(Date.parse(e.start_at), zone) !== m.day,
  );
  if (!other?.start_at) return null;
  return {
    record: { source, day: m.day },
    calendar: { source: "Google Calendar", day: localDay(Date.parse(other.start_at), zone) },
  };
}
