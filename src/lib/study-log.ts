import { formatInTimeZone } from "date-fns-tz";

/**
 * The study log: every timed or logged session, turned into the numbers and
 * shapes on the Study log page. Pure, so it's tested.
 */
export type StudySession = {
  id: string;
  course_id: string;
  topic_id?: string | null;
  start_at?: string | null;
  end_at?: string | null;
  actual_minutes?: number | null;
  notes?: string | null;
  created_at?: string | null;
};
export type LoggedSession = {
  id: string;
  course_id: string;
  topic_id: string | null;
  day: string;
  minutes: number;
  /** Minutes after local midnight, when the start time is known. */
  startMinute: number | null;
  start_at: string | null;
  end_at: string | null;
  notes: string;
};

const DAY = 86_400_000;
export const minutesOf = (s: StudySession) => {
  if (s.actual_minutes && s.actual_minutes > 0) return s.actual_minutes;
  if (s.start_at && s.end_at)
    return Math.max(
      0,
      Math.round((Date.parse(s.end_at) - Date.parse(s.start_at)) / 60_000),
    );
  return 0;
};

export function logSessions(
  sessions: StudySession[],
  zone = "America/Vancouver",
): LoggedSession[] {
  return sessions
    .flatMap((s) => {
      const when = s.start_at ?? s.created_at;
      const minutes = minutesOf(s);
      if (!when || !minutes) return [];
      const hm = s.start_at
        ? formatInTimeZone(s.start_at, zone, "H:m").split(":").map(Number)
        : null;
      return [
        {
          id: s.id,
          course_id: s.course_id,
          topic_id: s.topic_id ?? null,
          day: formatInTimeZone(when, zone, "yyyy-MM-dd"),
          minutes,
          startMinute: hm ? hm[0] * 60 + hm[1] : null,
          start_at: s.start_at ?? null,
          end_at: s.end_at ?? null,
          notes: (s.notes ?? "").trim(),
        },
      ];
    })
    .sort((a, b) => (b.start_at ?? b.day).localeCompare(a.start_at ?? a.day));
}

const shift = (day: string, n: number) =>
  new Date(Date.parse(`${day}T12:00:00Z`) + n * DAY).toISOString().slice(0, 10);

/** Monday-start week containing `day`. */
export const weekStart = (day: string) => {
  const dow = new Date(`${day}T12:00:00Z`).getUTCDay(); // 0 = Sunday
  return shift(day, -((dow + 6) % 7));
};

export type StudyStats = {
  weekMinutes: number;
  lastWeekMinutes: number;
  totalMinutes: number;
  sessions: number;
  /** Days in a row with study, ending today (or yesterday if today has none yet). */
  streak: number;
  bestStreak: number;
  longest: LoggedSession | null;
  /** Hour of day (0-23) with the most minutes, when start times are known. */
  peakHour: number | null;
  perDay: Map<string, number>;
};

export function studyStats(log: LoggedSession[], today: string): StudyStats {
  const perDay = new Map<string, number>();
  for (const s of log) perDay.set(s.day, (perDay.get(s.day) ?? 0) + s.minutes);
  const thisWeek = weekStart(today);
  const lastWeek = shift(thisWeek, -7);
  let weekMinutes = 0,
    lastWeekMinutes = 0,
    totalMinutes = 0;
  for (const [day, m] of perDay) {
    totalMinutes += m;
    if (day >= thisWeek && day <= today) weekMinutes += m;
    else if (day >= lastWeek && day < thisWeek) lastWeekMinutes += m;
  }
  let streak = 0;
  let d = perDay.has(today) ? today : shift(today, -1);
  while (perDay.has(d)) {
    streak++;
    d = shift(d, -1);
  }
  let bestStreak = 0,
    run = 0,
    prev = "";
  for (const day of [...perDay.keys()].sort()) {
    run = prev && shift(prev, 1) === day ? run + 1 : 1;
    bestStreak = Math.max(bestStreak, run);
    prev = day;
  }
  const hours = new Array(24).fill(0);
  for (const s of log)
    if (s.startMinute !== null)
      hours[Math.floor(s.startMinute / 60)] += s.minutes;
  const peak = Math.max(...hours);
  return {
    weekMinutes,
    lastWeekMinutes,
    totalMinutes,
    sessions: log.length,
    streak,
    bestStreak,
    longest: log.reduce<LoggedSession | null>(
      (a, s) => (!a || s.minutes > a.minutes ? s : a),
      null,
    ),
    peakHour: peak > 0 ? hours.indexOf(peak) : null,
    perDay,
  };
}

/** `weeks` columns of Monday→Sunday days ending with the current week. */
export function heatWeeks(today: string, weeks = 16) {
  const first = shift(weekStart(today), -7 * (weeks - 1));
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, i) => shift(first, w * 7 + i)),
  );
}

/** Minutes per course over the last `days` days, largest first. */
export function perCourse(log: LoggedSession[], today: string, days = 30) {
  const from = shift(today, -(days - 1));
  const by = new Map<string, number>();
  for (const s of log)
    if (s.day >= from && s.day <= today)
      by.set(s.course_id, (by.get(s.course_id) ?? 0) + s.minutes);
  return [...by.entries()]
    .map(([course_id, minutes]) => ({ course_id, minutes }))
    .sort((a, b) => b.minutes - a.minutes);
}

export const hoursText = (m: number) =>
  m < 60
    ? `${m} min`
    : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`;
