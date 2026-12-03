import { describe, expect, it } from "vitest";
import {
  heatWeeks,
  hoursText,
  logSessions,
  perCourse,
  studyStats,
  weekStart,
} from "@/lib/study-log";

const s = (id: string, start: string, min: number, course = "c1") => ({
  id,
  course_id: course,
  start_at: start,
  end_at: new Date(Date.parse(start) + min * 60_000).toISOString(),
});

describe("study log", () => {
  const log = logSessions([
    s("a", "2026-12-03T17:00:00Z", 50), // Thu Dec 3
    s("b", "2026-12-02T17:00:00Z", 30, "c2"), // Wed
    s("c", "2026-12-01T03:00:00Z", 90), // Mon Nov 30 evening in Vancouver
    s("d", "2026-11-25T17:00:00Z", 20), // last week
    {
      id: "e",
      course_id: "c1",
      actual_minutes: 15,
      created_at: "2026-11-20T20:00:00Z",
    },
    { id: "f", course_id: "c1" }, // nothing to count
  ]);
  it("turns sessions into dated minutes, newest first", () => {
    expect(log.map((x) => x.id)).toEqual(["a", "b", "c", "d", "e"]);
    expect(log.find((x) => x.id === "c")!.day).toBe("2026-11-30");
    expect(log.find((x) => x.id === "e")!.startMinute).toBeNull();
  });
  it("adds up the week, streaks and the longest session", () => {
    const st = studyStats(log, "2026-12-03");
    expect(weekStart("2026-12-03")).toBe("2026-11-30");
    expect(st.weekMinutes).toBe(170);
    expect(st.lastWeekMinutes).toBe(20);
    expect(st.streak).toBe(2); // Dec 2-3 (Dec 1 empty)
    expect(st.bestStreak).toBe(2);
    expect(st.longest!.id).toBe("c");
    expect(st.totalMinutes).toBe(205);
  });
  it("keeps a streak alive until the day is over", () => {
    expect(studyStats(log, "2026-12-04").streak).toBe(2);
    expect(studyStats(log, "2026-12-05").streak).toBe(0);
  });
  it("lays out the heat map and per-course minutes", () => {
    const w = heatWeeks("2026-12-03", 2);
    expect(w[0][0]).toBe("2026-11-23");
    expect(w[1][6]).toBe("2026-12-06");
    expect(perCourse(log, "2026-12-03", 7)).toEqual([
      { course_id: "c1", minutes: 140 },
      { course_id: "c2", minutes: 30 },
    ]);
    expect(hoursText(45)).toBe("45 min");
    expect(hoursText(125)).toBe("2 h 5 min");
  });
});
