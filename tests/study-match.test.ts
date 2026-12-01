import { describe, expect, it } from "vitest";
import { matchStudy } from "@/lib/study-match";

const courses = [
  {
    id: "e115",
    code: "ECON 115",
    title: "Introduction to Macroeconomic Principles",
  },
  { id: "e113", code: "ECON 113", title: "Introduction to Economic Issues" },
  { id: "psyc", code: "PSYC 100", title: "Introduction to Psychology I" },
  { id: "phil", code: "PHIL 100W", title: "Knowledge and Reality" },
  { id: "geog", code: "GEOG 104", title: "Climate Change" },
];
const topics = [
  {
    id: "mm",
    course_id: "e115",
    title: "Money multiplier and total money supply expansion",
  },
  {
    id: "dc",
    course_id: "psyc",
    title: "Depth cues: interposition vs retinal disparity",
  },
  { id: "pd", course_id: "e113", title: "Prisoner’s dilemma" },
];

describe("study sessions find their course", () => {
  it("uses the course code first", () => {
    expect(
      matchStudy(
        "ECON115 practice midterm, banking questions",
        courses,
        topics,
      ),
    ).toMatchObject({
      course_id: "e115",
      sure: true,
    });
  });
  it("uses everyday subject names and topic words", () => {
    const m = matchStudy(
      "psych flashcards on depth cues and retinal disparity",
      courses,
      topics,
    );
    expect(m).toMatchObject({ course_id: "psyc", topic_id: "dc", sure: true });
    expect(m.because).toContain("psych");
  });
  it("tells similar courses apart by topic", () => {
    expect(
      matchStudy("prisoner dilemma payoff tables", courses, topics).course_id,
    ).toBe("e113");
    expect(
      matchStudy("money multiplier and reserves", courses, topics).course_id,
    ).toBe("e115");
  });
  it("says it isn't sure rather than guess", () => {
    expect(matchStudy("went over my notes", courses, topics)).toMatchObject({
      course_id: null,
      sure: false,
    });
    // "econ" alone fits two courses equally.
    expect(matchStudy("econ reading", courses, topics).sure).toBe(false);
  });
});
