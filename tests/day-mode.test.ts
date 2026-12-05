/** What kind of day Today leads with, with a frozen clock. */
import { describe, it, expect } from "vitest";
import { fromZonedTime } from "date-fns-tz";
import { dayMode, hoursText } from "@/lib/day-mode";
import { whyNext, type WorkItem } from "@/lib/today-agenda";

const zone = "America/Vancouver";
const at = (local: string) => fromZonedTime(local, zone);
const exam3 = {
  id: "exam3",
  title: "Exam 3",
  course: "ECON 115",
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
const base = { zone, busyMinutes: 0, freeMinutes: 600, gaps: [] };

describe("dayMode", () => {
  it("exam morning", () => {
    const m = dayMode({
      ...base,
      assessments: [exam3, final],
      now: at("2026-12-04T08:00:00"),
    });
    expect(m.kind).toBe("exam");
    if (m.kind === "exam") expect(m.exam.id).toBe("exam3");
  });

  it("after marking it written: grade pending, next exam named", () => {
    const now = at("2026-12-04T17:00:00");
    const written = { ...exam3, owner_completed_at: now.toISOString() };
    const m = dayMode({ ...base, assessments: [written, final], now });
    expect(m.kind).toBe("after-exam");
    if (m.kind === "after-exam") {
      expect(m.graded).toBe(false);
      expect(m.next?.exam.id).toBe("final");
      expect(m.next?.when).toBe("In 10 days");
    }
  });

  it("after the last exam: no next", () => {
    const now = at("2026-12-04T17:00:00");
    const written = { ...exam3, owner_completed_at: now.toISOString() };
    const m = dayMode({ ...base, assessments: [written], now });
    expect(m.kind === "after-exam" && m.next).toBeNull();
  });

  it("the day after the exam is an ordinary day again", () => {
    const m = dayMode({
      ...base,
      assessments: [exam3, final],
      now: at("2026-12-05T09:00:00"),
    });
    expect(m.kind).toBe("quiet");
  });

  it("busy: five hours of commitments, or little time left", () => {
    const now = at("2026-12-07T09:00:00");
    const gap = { start: at("2026-12-07T15:00:00").getTime(), minutes: 45 };
    const full = dayMode({
      ...base,
      assessments: [],
      now,
      busyMinutes: 330,
      freeMinutes: 200,
      gaps: [gap],
    });
    expect(full.kind).toBe("busy");
    if (full.kind === "busy") expect(full.nextFree).toEqual(gap);
    expect(
      dayMode({
        ...base,
        assessments: [],
        now,
        busyMinutes: 90,
        freeMinutes: 60,
      }).kind,
    ).toBe("busy");
    expect(
      dayMode({
        ...base,
        assessments: [],
        now,
        busyMinutes: 90,
        freeMinutes: 400,
      }).kind,
    ).toBe("quiet");
  });

  it("hoursText", () => {
    expect(hoursText(45)).toBe("45m");
    expect(hoursText(120)).toBe("2h");
    expect(hoursText(330)).toBe("5h 30m");
  });
});

describe("whyNext", () => {
  const item: WorkItem = {
    key: "k",
    kind: "task",
    id: "t",
    task_id: "t",
    title: "Email Beedie",
    label: "Task",
    due: null,
    dueText: "no deadline",
    minutes: 30,
    goals: [],
    priority: 2,
  };
  const now = Date.parse("2026-12-05T17:00:00Z");
  it("says only what the ordering used", () => {
    expect(whyNext(item, now, true)).toBeNull();
    expect(whyNext({ ...item, due: now - 1 }, now, true)).toBe(
      "It's overdue, and overdue work comes first.",
    );
    expect(whyNext({ ...item, due: now + 1 }, now, true)).toBe(
      "It has the nearest deadline of anything open.",
    );
    expect(
      whyNext(
        {
          ...item,
          priority: 3,
          goals: [{ id: "g", title: "Get into Beedie" }],
        },
        now,
        true,
      ),
    ).toBe(
      "You marked it high priority and it moves “Get into Beedie” forward.",
    );
    expect(
      whyNext({ ...item, kind: "topic", dueText: "Weak on Exam 2" }, now, true),
    ).toBe("Weak on Exam 2");
  });
});

describe("Do this next wording", () => {
  it("a timed item past its time today reads overdue, not due today", async () => {
    const { relativeDue } = await import("@/lib/today-agenda");
    const now = fromZonedTime("2026-12-05T01:20:00", "America/Vancouver");
    const due = fromZonedTime(
      "2026-12-05T00:59:00",
      "America/Vancouver",
    ).getTime();
    expect(relativeDue(due, true, now, "America/Vancouver")).toBe(
      "overdue since 12:59 AM",
    );
    expect(relativeDue(due + 86400000, true, now, "America/Vancouver")).toBe(
      "tomorrow 12:59 AM",
    );
  });
  it("an exam on its day is a last review, not a deadline", () => {
    const exam: WorkItem = {
      key: "e",
      kind: "assessment",
      id: "e",
      task_id: null,
      title: "Exam 3",
      label: "ECON 115",
      due: Date.parse("2026-12-05T06:59:00Z"),
      dueText: "today",
      minutes: 60,
      goals: [],
      priority: 4,
    };
    expect(whyNext(exam, Date.parse("2026-12-04T22:00:00Z"), true)).toMatch(
      /^It's today/,
    );
  });
});
