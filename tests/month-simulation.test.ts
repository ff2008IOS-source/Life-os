/**
 * A month of a first-year term, Nov 16 – Dec 15 2026, with a frozen clock
 * at 8 AM, 2 PM and 11:30 PM Vancouver time each day. Four kinds of week:
 * routine, exam week (Exam 3 on Dec 4), grades week (Exam 3 graded Dec 9)
 * and a disrupted week (the final is moved, the calendar disagrees).
 * Every point checks that Today, School, reminders and the study timer
 * agree on what is ahead.
 */
import { describe, it, expect } from "vitest";
import { fromZonedTime, formatInTimeZone } from "date-fns-tz";
import {
  countdown,
  daysUntil,
  isAhead,
  nextExam,
  phase,
  dateConflict,
} from "@/lib/assessment-lifecycle";
import { buildAgenda } from "@/lib/today-agenda";
import { dayMode } from "@/lib/day-mode";
import { assessmentReminder } from "@/lib/notification-rules";
import {
  activeExam,
  courseExams,
  rankTopics,
  topicExam,
} from "@/lib/study-context";

const zone = "America/Vancouver";
const at = (local: string) => fromZonedTime(local, zone);
const day = (d: Date) => formatInTimeZone(d, zone, "yyyy-MM-dd");

type Row = {
  id: string;
  title: string;
  course: string;
  course_id: string;
  task_id: null;
  due_at: string | null;
  due_date: string | null;
  submission_state: string;
  earned_score: number | null;
  owner_completed_at?: string | null;
};
const row = (id: string, title: string, x: Partial<Row>): Row => ({
  id,
  title,
  course: "ECON 115",
  course_id: "econ",
  task_id: null,
  due_at: null,
  due_date: null,
  submission_state: "unknown",
  earned_score: null,
  ...x,
});

/** The term as it stands at `now`: what you'd see in the database then. */
function termAt(now: Date): Row[] {
  const t = now.getTime();
  const after = (local: string) => t >= at(local).getTime();
  return [
    row("e2", "Exam 2", { due_date: "2026-11-06", earned_score: 53.5 }),
    // Exam week: written Dec 4 (date-only, from the spreadsheet). Graded Dec 9.
    row("e3", "Exam 3", {
      due_date: "2026-12-04",
      earned_score: after("2026-12-09T12:00:00") ? 41 : null,
    }),
    // Disrupted week: on Dec 10 the final moves from Dec 14 to Dec 16.
    row("final", "Final exam", {
      due_date: after("2026-12-10T09:00:00") ? "2026-12-16" : "2026-12-14",
    }),
    // Routine coursework, one a week; handed in except PS 6.
    row("ps5", "Problem set 5", {
      due_at: at("2026-11-27T23:59:00").toISOString(),
      submission_state: after("2026-11-27T20:00:00")
        ? "submitted"
        : "unsubmitted",
    }),
    row("ps6", "Problem set 6", {
      due_at: at("2026-12-04T23:59:00").toISOString(),
      submission_state: "unsubmitted",
    }),
    row("bus", "Excel case 3", {
      course: "BUS 237",
      course_id: "bus",
      due_at: at("2026-11-20T17:00:00").toISOString(),
      submission_state: after("2026-11-20T10:00:00")
        ? "submitted"
        : "unsubmitted",
    }),
  ];
}

const points: Date[] = [];
for (let d = at("2026-11-16T00:00:00"); d < at("2026-12-16T00:00:00");) {
  const ymd = day(d);
  for (const h of ["08:00:00", "14:00:00", "23:30:00"])
    points.push(at(`${ymd}T${h}`));
  d = at(
    formatInTimeZone(new Date(d.getTime() + 30 * 3600000), zone, "yyyy-MM-dd") +
      "T00:00:00",
  );
}

describe("a simulated month", () => {
  it("covers 30 days", () => {
    expect(new Set(points.map(day)).size).toBe(30);
  });

  it("every surface agrees on what is ahead, at every point", () => {
    for (const now of points) {
      const rows = termAt(now);
      const label = now.toISOString();
      const next = nextExam(rows, now);
      // Never a countdown to something already written.
      if (next) {
        expect(isAhead(next, now), label).toBe(true);
        expect(daysUntil(next, now)!, label).toBeGreaterThanOrEqual(0);
        expect(countdown(next, now), label).not.toMatch(/-|^0/);
      }
      const agenda = buildAgenda({
        now,
        zone,
        events: [],
        calendars: [],
        assessments: rows,
        tasks: [],
        goals: [],
        goalTasks: [],
        milestones: [],
        focusMinutesThisWeek: 0,
      });
      for (const r of rows) {
        const p = phase(r, now);
        const inDue = agenda.due.some((d) => d.key === r.id);
        const inWork = agenda.pool.some((w) => w.item.id === r.id);
        // Written exams leave Today entirely. Handed-in work is no longer
        // suggested (it may still be listed this week, marked handed in).
        if (p === "written") expect(inDue, `${label} ${r.id} due`).toBe(false);
        if (p === "written" || p === "done")
          expect(inWork, `${label} ${r.id} work`).toBe(false);
        // Reminders stop once it's no longer ahead.
        if (!isAhead(r, now))
          expect(assessmentReminder(r, now), `${label} ${r.id}`).toBeNull();
      }
      // Overdue coursework stays visible as overdue, not as "written".
      const ps6 = rows.find((r) => r.id === "ps6")!;
      if (phase(ps6, now) === "overdue" && now < at("2026-12-07T00:00:00"))
        expect(agenda.due.find((d) => d.key === "ps6")?.overdue, label).toBe(
          true,
        );
      // Exam mode only on an exam's own day.
      const mode = dayMode({
        assessments: rows,
        now,
        zone,
        busyMinutes: 0,
        freeMinutes: 600,
        gaps: [],
      });
      if (mode.kind === "exam")
        expect(mode.exam.due_date, label).toBe(day(now));
      // The study timer picks an exam that's still ahead (or none).
      const timer = activeExam(
        courseExams(
          "econ",
          rows.map((r) => ({ ...r, graded: r.earned_score !== null })),
          now.getTime(),
        ),
        now.getTime(),
      );
      if (timer) expect(timer.title, label).toBe(next?.title);
    }
  });

  it("exam week: Exam 3 is Today on Dec 4 and gone at 12:00 AM Dec 5", () => {
    const morning = at("2026-12-04T08:00:00");
    expect(countdown(nextExam(termAt(morning), morning)!, morning)).toBe(
      "Today",
    );
    const after = at("2026-12-05T00:00:00");
    expect(nextExam(termAt(after), after)?.id).toBe("final");
    expect(countdown(nextExam(termAt(after), after)!, after)).toBe("In 9 days");
  });

  it("grades week: the grade arrives; Exam 3 stays written, not back in the list", () => {
    const now = at("2026-12-09T13:00:00");
    const e3 = termAt(now).find((r) => r.id === "e3")!;
    expect(e3.earned_score).toBe(41);
    expect(phase(e3, now)).toBe("written");
  });

  it("disrupted week: a moved final recounts, and a calendar that disagrees is shown", () => {
    const before = at("2026-12-10T08:00:00");
    const moved = at("2026-12-10T10:00:00");
    expect(countdown(nextExam(termAt(before), before)!, before)).toBe(
      "In 4 days",
    );
    expect(countdown(nextExam(termAt(moved), moved)!, moved)).toBe("In 6 days");
    const final = termAt(moved).find((r) => r.id === "final")!;
    const stale = {
      title: "ECON 115 Final exam",
      start_at: at("2026-12-14T09:00:00").toISOString(),
      end_at: at("2026-12-14T12:00:00").toISOString(),
    };
    expect(dateConflict(final, [stale], "Canvas")).toEqual({
      record: { source: "Canvas", day: "2026-12-16" },
      calendar: { source: "Google Calendar", day: "2026-12-14" },
    });
  });
});

describe("study logging the week of Exam 3", () => {
  const now = at("2026-12-02T20:00:00").getTime();
  const exams = courseExams(
    "econ",
    [
      {
        id: "e1",
        course_id: "econ",
        title: "Exam 1 — October 9",
        due_date: "2026-10-09",
        graded: true,
      },
      { id: "e3", course_id: "econ", title: "Exam 3", due_date: "2026-12-04" },
      {
        id: "f",
        course_id: "econ",
        title: "Final exam",
        due_date: "2026-12-14",
      },
    ],
    now,
  );
  const topics = [
    {
      id: "t1",
      course_id: "econ",
      title: "Price elasticity of demand",
      notes: "Exam 1",
      mastery: "practicing",
    },
    {
      id: "t3",
      course_id: "econ",
      title: "Aggregate demand shocks",
      notes: "ECON 115 Exam 3",
      mastery: "needs_review",
    },
    {
      id: "tx",
      course_id: "econ",
      title: "Comparative advantage",
      notes: null,
      mastery: "unstudied",
    },
  ];

  it("notes saying 'ECON 115 Exam 3' tie the topic to Exam 3 (not the course number)", () => {
    expect(topicExam(topics[1], exams)?.key).toBe("n:3");
  });

  it("the timer defaults to Exam 3, and its topics come first", () => {
    const active = activeExam(exams, now)!;
    expect(active.title).toBe("Exam 3");
    const ranked = rankTopics({
      topics,
      courseId: "econ",
      exams,
      examKey: active.key,
      query: "",
      now,
    });
    expect(ranked[0].topic.id).toBe("t3");
  });

  it("searching an Exam 1 topic still finds it, labelled as another exam's", () => {
    const ranked = rankTopics({
      topics,
      courseId: "econ",
      exams,
      examKey: "n:3",
      query: "elasticity",
      now,
    });
    expect(ranked.map((r) => r.topic.id)).toEqual(["t1"]);
    expect(ranked[0].group).toBe("other_exam");
    expect(ranked[0].exam?.number).toBe(1);
  });
});
