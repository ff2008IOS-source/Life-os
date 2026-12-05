/**
 * What kind of day it is, from real data, so Today can lead with what
 * matters: an exam morning, the hours after an exam, a packed day or an
 * open one. Pure and tested; Today only renders it.
 */
import {
  countdown,
  isExam,
  localDay,
  moment,
  nextExam,
  phase,
  type LifecycleInput,
} from "./assessment-lifecycle";

type Exam = LifecycleInput & { id: string; title: string; course?: string };

export type DayMode =
  | { kind: "exam"; exam: Exam; when: string }
  | {
      kind: "after-exam";
      exam: Exam;
      graded: boolean;
      next: { exam: Exam; when: string } | null;
    }
  | {
      kind: "busy";
      busyMinutes: number;
      freeMinutes: number;
      nextFree: { start: number; minutes: number } | null;
    }
  | { kind: "quiet"; freeMinutes: number };

/** A day with five hours of commitments, or under two free, is busy. */
export const BUSY_MINUTES = 300;
export const TIGHT_FREE_MINUTES = 120;

export function dayMode(input: {
  assessments: Exam[];
  now: Date;
  zone: string;
  busyMinutes: number;
  freeMinutes: number;
  gaps: { start: number; minutes: number }[];
}): DayMode {
  const { now, zone } = input;
  const today = localDay(now, zone);
  const exams = input.assessments.filter((a) => !a.dropped && isExam(a.title));
  const examToday = exams.find((a) => phase(a, now, zone) === "today");
  if (examToday)
    return {
      kind: "exam",
      exam: examToday,
      when: countdown(examToday, now, zone) ?? "Today",
    };
  const writtenToday = exams.find((a) => {
    const m = moment(a, zone);
    const markedToday =
      !!a.owner_completed_at && localDay(Date.parse(a.owner_completed_at), zone) === today;
    return phase(a, now, zone) === "written" && (m?.day === today || markedToday);
  });
  if (writtenToday) {
    const next = nextExam(exams, now, zone);
    return {
      kind: "after-exam",
      exam: writtenToday,
      graded:
        writtenToday.earned_score !== null &&
        writtenToday.earned_score !== undefined,
      next: next ? { exam: next, when: countdown(next, now, zone)! } : null,
    };
  }
  if (
    input.busyMinutes >= BUSY_MINUTES ||
    (input.busyMinutes > 0 && input.freeMinutes < TIGHT_FREE_MINUTES)
  )
    return {
      kind: "busy",
      busyMinutes: input.busyMinutes,
      freeMinutes: input.freeMinutes,
      nextFree:
        input.gaps.find((g) => g.start >= now.getTime() && g.minutes >= 15) ??
        null,
    };
  return { kind: "quiet", freeMinutes: input.freeMinutes };
}

export const hoursText = (minutes: number) =>
  minutes >= 60
    ? `${Math.floor(minutes / 60)}h${minutes % 60 ? ` ${Math.round(minutes % 60)}m` : ""}`
    : `${Math.round(minutes)}m`;
