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
const final = {
  course_id: "psyc",
  title: "PSYC 100 Final Exam",
  start: Date.parse("2026-12-13T02:00:00Z"),
};

describe("only topics an upcoming assessment will test", () => {
  it("keeps topics named for the next exam and drops tested or unplaced ones", () => {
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
        { course_id: "econ", title: "IS-LM shifts", notes: "Exam 3 practice" },
      ],
      econ,
      events,
      NOW,
    );
    expect(out.map((t) => t.title)).toEqual(["IS-LM shifts"]);
    expect(out[0].reason).toBe("On ECON 115 · Exam 3");
  });
  it("ties a chapter taught since the last exam to the next dated exam", () => {
    const dated = [
      ...psyc,
      {
        course_id: "psyc",
        title: "Exam 3",
        due_at: "2026-12-10T21:30:00Z",
        due_date: null,
        graded: false,
      },
    ];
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
      dated,
      [],
      NOW,
    );
    expect(out.map((t) => [t.title, t.reason])).toEqual([
      ["Stress hormones", "On Exam 3"],
    ]);
  });
  it("shows nothing for a course whose next exam has no date", () => {
    const undated = [
      ...psyc,
      {
        course_id: "psyc",
        title: "Exam 3",
        due_at: null,
        due_date: null,
        graded: false,
      },
    ];
    expect(
      timedTopics(
        [{ course_id: "psyc", title: "Stress hormones", notes: "Chapter 10" }],
        undated,
        [],
        NOW,
      ),
    ).toEqual([]);
  });
  it("brings the whole course back for a final", () => {
    const out = timedTopics(
      [
        {
          course_id: "psyc",
          title: "Depth cues",
          notes: "Unit / Week: Chapter 4",
        },
        { course_id: "psyc", title: "Untagged review", notes: "" },
      ],
      psyc,
      [final],
      NOW,
    );
    expect(out.map((t) => t.reason)).toEqual([
      "Final prep: PSYC 100 Final Exam",
      "Final prep: PSYC 100 Final Exam",
    ]);
  });
  it("puts the course with the nearest exam first", () => {
    const out = timedTopics(
      [
        { course_id: "psyc", title: "Stress hormones", notes: "Chapter 10" },
        { course_id: "econ", title: "IS-LM shifts", notes: "Exam 3 practice" },
      ],
      [...psyc, ...econ],
      [...events, final],
      NOW,
    );
    expect(out.map((t) => t.course_id)).toEqual(["econ", "psyc"]);
  });
});
