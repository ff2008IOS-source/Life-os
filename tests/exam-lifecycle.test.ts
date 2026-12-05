/**
 * The exam rollover, with a frozen clock. Regression for Today reading
 * "0 days until ECON 115 Exam 3" after the exam was written on Dec 4, 2026.
 */
import { describe, it, expect } from "vitest";
import { fromZonedTime } from "date-fns-tz";
import {
  countdown,
  daysUntil,
  isAhead,
  nextExam,
  phase,
  withCalendarTimes,
  dateConflict,
} from "@/lib/assessment-lifecycle";
import { buildAgenda, type AgendaInput } from "@/lib/today-agenda";
import { activeExam, courseExams } from "@/lib/study-context";
import { courseExams as timingExams } from "@/lib/topic-timing";

const zone = "America/Vancouver";
const at = (local: string) => fromZonedTime(local, zone);

// The real shape of the record: a date-only row from the old spreadsheet.
const exam3 = {
  id: "exam3",
  title: "Exam 3",
  course: "ECON 115",
  course_id: "econ",
  task_id: null,
  due_at: null,
  due_date: "2026-12-04",
  submission_state: "unknown",
  earned_score: null,
};
const final = {
  ...exam3,
  id: "final",
  title: "Final exam",
  due_date: "2026-12-14",
};
const problemSet = {
  ...exam3,
  id: "ps",
  title: "Problem set 6",
  due_at: at("2026-12-04T23:59:00").toISOString(),
  due_date: null,
  submission_state: "not_submitted",
};
// The exam in Google Calendar: 2:00–4:00 PM on Dec 4.
const examEvent = {
  title: "ECON 115 Exam 3",
  start_at: at("2026-12-04T14:00:00").toISOString(),
  end_at: at("2026-12-04T16:00:00").toISOString(),
};

const agenda = (now: Date, assessments: AgendaInput["assessments"]) =>
  buildAgenda({
    now,
    zone,
    events: [],
    calendars: [],
    assessments,
    tasks: [],
    goals: [],
    goalTasks: [],
    milestones: [],
    focusMinutesThisWeek: 0,
  });

describe("exam lifecycle (date-only, no calendar time)", () => {
  it("before the exam: counts whole Vancouver days, never rounds", () => {
    const now = at("2026-12-01T21:00:00");
    expect(phase(exam3, now)).toBe("upcoming");
    expect(daysUntil(exam3, now)).toBe(3);
    expect(countdown(exam3, now)).toBe("In 3 days");
    expect(countdown(exam3, at("2026-12-03T23:30:00"))).toBe("Tomorrow");
  });

  it("on exam day it reads Today, not 0 or 1 days", () => {
    const now = at("2026-12-04T08:00:00");
    expect(phase(exam3, now)).toBe("today");
    expect(countdown(exam3, now)).toBe("Today");
    expect(nextExam([exam3, final], now)?.id).toBe("exam3");
  });

  it("marked written: leaves at once, even with the grade pending", () => {
    const now = at("2026-12-04T17:00:00");
    const written = { ...exam3, owner_completed_at: now.toISOString() };
    expect(phase(written, now)).toBe("written");
    expect(isAhead(written, now)).toBe(false);
    expect(nextExam([written, final], now)?.id).toBe("final");
    const a = agenda(now, [written, final]);
    expect(a.due.map((d) => d.key)).not.toContain("exam3");
  });

  it("the day after: written, gone everywhere, next exam shown", () => {
    for (const t of ["2026-12-05T00:00:00", "2026-12-05T00:30:00", "2026-12-05T09:00:00"]) {
      const now = at(t);
      expect(phase(exam3, now)).toBe("written");
      expect(nextExam([exam3, final], now)?.id).toBe("final");
      expect(agenda(now, [exam3, final]).due.map((d) => d.key)).not.toContain(
        "exam3",
      );
    }
  });

  it("no next exam: nothing to count down to", () => {
    expect(nextExam([exam3], at("2026-12-05T09:00:00"))).toBeNull();
  });

  it("an overdue assignment stays visible as overdue, unlike a written exam", () => {
    const now = at("2026-12-05T09:00:00");
    expect(phase(problemSet, now)).toBe("overdue");
    const due = agenda(now, [exam3, problemSet]).due;
    expect(due.find((d) => d.key === "ps")?.overdue).toBe(true);
    expect(due.find((d) => d.key === "exam3")).toBeUndefined();
  });
});

describe("exam lifecycle with the calendar's time", () => {
  const [timed] = withCalendarTimes([exam3], [examEvent]);

  it("takes the time from a matching calendar event, never inventing one", () => {
    expect(timed.starts_at).toBe(examEvent.start_at);
    expect(timed.ends_at).toBe(examEvent.end_at);
    // No match (other course): left date-only.
    const [other] = withCalendarTimes([exam3], [
      { ...examEvent, title: "ECON 113 Exam 3" },
    ]);
    expect(other.ends_at).toBeUndefined();
  });

  it("rolls over exactly at the scheduled end", () => {
    expect(countdown(timed, at("2026-12-04T09:00:00"))).toBe("Today, 2:00 PM");
    expect(phase(timed, at("2026-12-04T15:59:00"))).toBe("today");
    expect(phase(timed, at("2026-12-04T16:00:00"))).toBe("written");
    expect(nextExam([timed, final], at("2026-12-04T16:00:00"))?.id).toBe(
      "final",
    );
    const a = agenda(at("2026-12-04T16:01:00"), [timed, final]);
    expect(a.due.map((d) => d.key)).not.toContain("exam3");
  });

  it("a Canvas time wins over the calendar", () => {
    const canvas = { ...exam3, due_at: at("2026-12-04T11:00:00").toISOString() };
    const [kept] = withCalendarTimes([canvas], [examEvent]);
    expect(kept.ends_at).toBeUndefined();
    expect(phase(kept, at("2026-12-04T12:00:00"))).toBe("written");
  });

  it("surfaces a date conflict with both sources", () => {
    const moved = { ...examEvent, start_at: at("2026-12-05T14:00:00").toISOString() };
    expect(dateConflict(exam3, [moved], "Canvas")).toEqual({
      record: { source: "Canvas", day: "2026-12-04" },
      calendar: { source: "Google Calendar", day: "2026-12-05" },
    });
  });

  it("rescheduling recalculates the countdown", () => {
    const later = { ...exam3, due_date: "2026-12-08" };
    expect(countdown(later, at("2026-12-05T09:00:00"))).toBe("In 3 days");
  });
});

describe("study defaults move forward after the exam", () => {
  const rows = [
    { id: "e1", course_id: "econ", title: "Exam 1 — October 9", due_date: "2026-10-09", graded: true },
    { id: "e3", course_id: "econ", title: "Exam 3", due_date: "2026-12-04" },
    { id: "f", course_id: "econ", title: "Final exam", due_date: "2026-12-14" },
  ];
  it("studying the morning of Exam 3: Exam 3", () => {
    const now = at("2026-12-04T08:00:00").getTime();
    expect(activeExam(courseExams("econ", rows, now), now)?.title).toBe("Exam 3");
  });
  it("the day after: the final", () => {
    const now = at("2026-12-05T09:00:00").getTime();
    expect(activeExam(courseExams("econ", rows, now), now)?.title).toBe(
      "Final exam",
    );
  });
  it("marked written the same afternoon: the final", () => {
    const now = at("2026-12-04T17:00:00").getTime();
    const marked = rows.map((r) =>
      r.id === "e3" ? { ...r, owner_completed_at: "2026-12-04T23:00:00Z" } : r,
    );
    expect(activeExam(courseExams("econ", marked, now), now)?.title).toBe(
      "Final exam",
    );
  });
  it("logging past study (dated before the exam) still means Exam 3", () => {
    const then = at("2026-12-02T20:00:00").getTime();
    expect(activeExam(courseExams("econ", rows, then), then)?.title).toBe(
      "Exam 3",
    );
  });
  it("Vancouver dates in winter: Exam 3 isn't written at 11:30 PM on Dec 4", () => {
    const late = at("2026-12-04T23:30:00").getTime();
    const exams = timingExams(
      [{ course_id: "econ", title: "Exam 3", due_at: null, due_date: "2026-12-04", graded: false }],
      [],
      late,
    );
    expect(exams[0].written).toBe(false);
  });
});
