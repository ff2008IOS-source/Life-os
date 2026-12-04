import { describe, expect, it } from "vitest";
import {
  activeExam,
  courseExams,
  duplicateOf,
  examLabel,
  rankTopics,
  textScore,
  topicExam,
} from "@/lib/study-context";

// ECON 115 as it really is on Dec 4, 2026: Exam 1 and 2 written and marked,
// Exam 3 today, plus a stray undated "Exam 1" duplicate from the syllabus.
const NOW = Date.parse("2026-12-04T17:00:00Z"); // 10:00 in Vancouver
const C = "econ115";
const assessments = [
  {
    id: "e1",
    course_id: C,
    title: "Exam 1 — October 9",
    due_date: "2026-10-09",
    graded: true,
  },
  { id: "e1dup", course_id: C, title: "Exam 1", due_date: null, graded: false },
  {
    id: "e2",
    course_id: C,
    title: "Exam 2",
    due_date: "2026-11-13",
    graded: true,
  },
  {
    id: "e3",
    course_id: C,
    title: "Exam 3",
    due_date: "2026-12-04",
    graded: false,
  },
  {
    id: "ps",
    course_id: C,
    title: "Problem Set 6",
    due_date: "2026-12-01",
    graded: true,
  },
  {
    id: "pr",
    course_id: C,
    title: "Exam 3 practice questions",
    due_date: null,
  },
  {
    id: "other",
    course_id: "econ113",
    title: "Cumulative final exam",
    due_date: null,
  },
];
const topic = (id: string, title: string, notes = "", extra = {}) => ({
  id,
  course_id: C,
  title,
  notes,
  mastery: "unstudied",
  suggestion_state: "active",
  ...extra,
});
const topics = [
  topic(
    "cpi",
    "CPI, inflation and purchasing power",
    "Unit / Week: Exam 1 prep",
    { mastery: "mastered" },
  ),
  topic("save1", "Savings-investment identities", "Unit / Week: Exam 1 prep", {
    mastery: "mastered",
  }),
  topic(
    "mult2",
    "Money multiplier and total money supply expansion",
    "Banking operations · From Econ 105 Midterm 2 Summer22 solutions.pdf",
    { suggestion_state: "suggested" },
  ),
  topic("nat2", "National Savings", "1 · From Econ 115 Mid 2 (1).pdf", {
    suggestion_state: "suggested",
  }),
  topic("ad3", "Aggregate demand and the multiplier", "", {
    assessment_id: "e3",
  }),
  topic("fx3", "Exchange rates and net exports", "Lecture 22 · Exam 3 scope"),
  topic("loose", "Monetary policy tools"),
  topic("gone", "Old dismissed thing", "", { suggestion_state: "dismissed" }),
  {
    id: "x",
    course_id: "econ113",
    title: "Money multiplier",
    mastery: "unstudied",
  },
];

describe("study context: which exam you're studying for", () => {
  const exams = courseExams(C, assessments, NOW);
  it("reads the course's exams in order and merges duplicates", () => {
    expect(exams.map((e) => e.key)).toEqual(["n:1", "n:2", "n:3"]);
    expect(exams[0]).toMatchObject({
      id: "e1",
      ids: ["e1", "e1dup"],
      written: true,
    });
    expect(exams[2]).toMatchObject({ id: "e3", written: false });
    // Practice papers and other courses aren't exams of this course.
    expect(
      exams.some((e) => e.ids.includes("pr") || e.ids.includes("other")),
    ).toBe(false);
  });
  it("makes Exam 3 the active exam once 1 and 2 are written, even on exam day", () => {
    expect(activeExam(exams, NOW)?.key).toBe("n:3");
    expect(examLabel(activeExam(exams, NOW)!, NOW)).toBe("Exam 3 · today");
    expect(examLabel(exams[0], NOW)).toBe("Exam 1 · written");
  });
  it("moves on to the final after the last midterm is written", () => {
    const later = Date.parse("2026-12-06T17:00:00Z");
    const withFinal = [
      ...assessments,
      { id: "fin", course_id: C, title: "Final exam", due_date: "2026-12-15" },
    ];
    const ex = courseExams(C, withFinal, later);
    expect(activeExam(ex, later)?.key).toBe("final");
  });
  it("ties topics to exams by link first, then by what their notes say", () => {
    const by = (id: string) =>
      topicExam(
        topics.find((t) => t.id === id)!,
        exams,
      )?.key ?? null;
    expect(by("cpi")).toBe("n:1"); // "Exam 1 prep"
    expect(by("nat2")).toBe("n:2"); // "Mid 2"
    expect(by("mult2")).toBe("n:2"); // "Midterm 2 ... solutions"
    expect(by("ad3")).toBe("n:3"); // linked
    expect(by("fx3")).toBe("n:3"); // "Exam 3 scope"
    expect(by("loose")).toBeNull();
  });
});

describe("study context: ranking topics when logging", () => {
  const exams = courseExams(C, assessments, NOW);
  const rank = (
    query: string,
    examKey: string | null = "n:3",
    lastStudied = {},
  ) =>
    rankTopics({
      topics,
      courseId: C,
      exams,
      examKey,
      query,
      lastStudied,
      now: NOW,
    });
  it("with no search, shows Exam 3 topics first and earlier exams last", () => {
    const r = rank("");
    expect(
      r
        .slice(0, 2)
        .map((x) => x.topic.id)
        .sort(),
    ).toEqual(["ad3", "fx3"]);
    expect(r[2].topic.id).toBe("loose");
    expect(r.slice(3).every((x) => x.group === "other_exam")).toBe(true);
    expect(r.some((x) => x.topic.id === "gone" || x.topic.id === "x")).toBe(
      false,
    );
  });
  it("puts the Exam 3 topic above a closer-worded Exam 2 topic (the reported bug)", () => {
    const r = rank("multiplier");
    expect(r[0].topic.id).toBe("ad3");
    expect(r.find((x) => x.topic.id === "mult2")!.group).toBe("other_exam");
  });
  it("still finds an earlier exam's topic when you search for it", () => {
    const r = rank("CPI inflation");
    expect(r.map((x) => x.topic.id)).toEqual(["cpi"]);
  });
  it("matches word starts and typos", () => {
    expect(
      textScore("exchng rate", "Exchange rates and net exports"),
    ).toBeGreaterThan(0.5);
    expect(rank("exch")[0].topic.id).toBe("fx3");
  });
  it("for the final (or no particular exam), every exam's topics count", () => {
    const r = rank("savings", null);
    expect(r.map((x) => x.topic.id).sort()).toEqual(["nat2", "save1"]);
    expect(r.every((x) => x.group === "this_exam")).toBe(true);
  });
  it("lets recent study nudge order inside a group, never across groups", () => {
    const r = rank("", "n:3", { loose: NOW - 3_600_000, cpi: NOW - 3_600_000 });
    expect(r.findIndex((x) => x.topic.id === "cpi")).toBeGreaterThan(
      r.findIndex((x) => x.topic.id === "loose"),
    );
    expect(r.findIndex((x) => x.topic.id === "loose")).toBe(2);
  });
});

describe("study context: no duplicate topics", () => {
  it("catches the same words in another order, plurals and near spellings", () => {
    expect(duplicateOf("identities savings-investment", topics, C)?.id).toBe(
      "save1",
    );
    expect(duplicateOf("National saving", topics, C)?.id).toBe("nat2");
    expect(duplicateOf("Exchange rate and net export", topics, C)?.id).toBe(
      "fx3",
    );
    expect(duplicateOf("Fiscal multiplier", topics, C)).toBeNull();
    // Another course's topic is not a duplicate.
    expect(duplicateOf("Money multiplier", topics, C)).toBeNull();
  });
});

describe("study context: module names", () => {
  it("reads the unit from imported notes or the section from file topics", async () => {
    const { topicModule } = await import("@/lib/study-context");
    expect(
      topicModule({
        notes: "Course: ECON 115\nUnit / Week: Week 9\nStatus: x",
      }),
    ).toBe("Week 9");
    expect(
      topicModule({
        notes: "Banking operations · From Econ 105 Midterm 2.pdf",
      }),
    ).toBe("Banking operations");
    expect(
      topicModule({ notes: "1 · From Econ 115 Mid 2 (1).pdf" }),
    ).toBeNull();
    expect(topicModule({ notes: "" })).toBeNull();
  });
});
