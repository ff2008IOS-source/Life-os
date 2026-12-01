import { describe, expect, it } from "vitest";
import { timedTopics, type TimingAssessment } from "@/lib/topic-timing";

const NOW = Date.parse("2026-12-01T20:00:00Z");
const psyc: TimingAssessment[] = [
  {
    course_id: "psyc",
    title: "InQuizitive: Chapter 4: Sensation and Perception",
    due_at: "2026-10-15T21:30:00Z",
    due_date: null,
    graded: true,
  },
  {
    course_id: "psyc",
    title: "Exam 1",
    due_at: "2026-10-01T21:30:00Z",
    due_date: null,
    graded: true,
  },
  {
    course_id: "psyc",
    title: "Exam 2",
    due_at: "2026-11-05T21:30:00Z",
    due_date: null,
    graded: true,
  },
  {
    course_id: "psyc",
    title: "InQuizitive: Chapter 10: Stress and Health",
    due_at: "2026-11-26T21:30:00Z",
    due_date: null,
    graded: true,
  },
  {
    course_id: "psyc",
    title: "Exam 3",
    due_at: null,
    due_date: null,
    graded: false,
  },
];
const econ: TimingAssessment[] = [
  {
    course_id: "econ",
    title: "Exam 1",
    due_at: "2026-10-02T17:30:00Z",
    due_date: null,
    graded: true,
  },
  {
    course_id: "econ",
    title: "Midterm 2",
    due_at: "2026-11-06T17:30:00Z",
    due_date: null,
    graded: true,
  },
];
const events = [
  {
    course_id: "econ",
    title: "ECON 115 · Exam 3",
    start: Date.parse("2026-12-04T17:30:00Z"),
  },
  {
    course_id: "econ",
    title: "ECON 115 · Exam warm-up",
    start: Date.parse("2026-12-04T16:00:00Z"),
  },
];

describe("topics follow the exam calendar", () => {
  it("sets aside topics whose exam has been written", () => {
    const out = timedTopics(
      [
        {
          course_id: "econ",
          title: "CPI and inflation",
          notes: "Unit / Week: Exam 1 prep",
        },
        {
          course_id: "econ",
          title: "Money multiplier",
          notes: "From Econ 105 Midterm 2 Fall 2021 Solutions.pdf",
        },
        { course_id: "econ", title: "Aggregate demand", notes: "" },
      ],
      econ,
      events,
      NOW,
    );
    expect(out.map((t) => t.title)).toEqual(["Aggregate demand"]);
    expect(out[0].reason).toBe("Before ECON 115 · Exam 3");
  });
  it("ties a chapter to the exam written after it was taught", () => {
    const out = timedTopics(
      [
        {
          course_id: "psyc",
          title: "Depth cues",
          notes: "Unit / Week: Chapter 4",
        },
        {
          course_id: "psyc",
          title: "Stress hormones",
          notes: "Unit / Week: Chapter 10",
        },
      ],
      psyc,
      [],
      NOW,
    );
    expect(out.map((t) => t.title)).toEqual(["Stress hormones"]);
  });
  it("brings tested topics back when the next exam is the final", () => {
    const out = timedTopics(
      [
        {
          course_id: "psyc",
          title: "Depth cues",
          notes: "Unit / Week: Chapter 4",
        },
      ],
      psyc,
      [
        {
          course_id: "psyc",
          title: "PSYC 100 Final Exam",
          start: Date.parse("2026-12-13T02:00:00Z"),
        },
      ],
      NOW,
    );
    expect(out).toHaveLength(1);
    expect(out[0].reason).toBe("Final prep: PSYC 100 Final Exam");
  });
  it("puts the course with the nearest exam first", () => {
    const out = timedTopics(
      [
        { course_id: "psyc", title: "Stress hormones", notes: "Chapter 10" },
        { course_id: "econ", title: "Aggregate demand", notes: "" },
      ],
      [...psyc, ...econ],
      [
        ...events,
        {
          course_id: "psyc",
          title: "PSYC 100 Final Exam",
          start: Date.parse("2026-12-13T02:00:00Z"),
        },
      ],
      NOW,
    );
    expect(out.map((t) => t.course_id)).toEqual(["econ", "psyc"]);
  });
});
