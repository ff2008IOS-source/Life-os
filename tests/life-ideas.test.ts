import { describe, expect, it } from "vitest";
import { lifeIdeas } from "@/lib/life-ideas";
import { withOwnerCompletion, gradeState } from "@/lib/academic-grades";
import { QUOTES, quoteFor } from "@/lib/daily-quote";
import { PORTRAITS } from "@/lib/quote-portraits";

describe("lifeIdeas", () => {
  const base = {
    today: "2026-12-03",
    assessments: [],
    career: [],
    contacts: [],
    goals: [],
  };
  it("draws on assessments, career, people and goals, dated work first", () => {
    const ideas = lifeIdeas({
      ...base,
      assessments: [
        {
          id: "a",
          title: "Final Exam",
          course: "PSYC 100",
          due: "2026-12-12",
          done: false,
        },
        {
          id: "b",
          title: "Essay",
          course: "PHIL 100W",
          due: "2026-11-24",
          done: true,
        },
      ],
      career: [
        {
          id: "s",
          kind: "skill",
          title: "SQL",
          status: "in_progress",
          due_date: null,
        },
        {
          id: "p",
          kind: "portfolio_project",
          title: "Stats site",
          status: "not_started",
          due_date: null,
        },
        {
          id: "x",
          kind: "skill",
          title: "Old",
          status: "completed",
          due_date: null,
        },
      ],
      contacts: [{ id: "c", name: "Sam", next_follow_up_date: "2026-12-05" }],
      goals: [{ id: "g", title: "Dunk", status: "active" }],
    });
    expect(ideas.map((i) => i.title)).toEqual([
      "Prepare for PSYC 100 Final Exam",
      "Follow up with Sam",
      "Practise SQL",
      "Take a step on Dunk",
      "Work on Stats site",
    ]);
  });
  it("skips test data and far-off assessments", () => {
    const ideas = lifeIdeas({
      ...base,
      assessments: [
        {
          id: "a",
          title: "[TEST] Quiz",
          course: "X",
          due: "2026-12-04",
          done: false,
        },
        { id: "b", title: "Exam", course: "X", due: "2027-03-01", done: false },
      ],
    });
    expect(ideas).toEqual([]);
  });
});

describe("owner-completed coursework", () => {
  it("reads as done when Canvas had nothing to submit", () => {
    const [row] = withOwnerCompletion([
      {
        submission_state: "not_submitted",
        owner_completed_at: "2026-12-03T10:00:00Z",
      },
    ]);
    expect(row.submission_state).toBe("completed");
    expect((row as { stored_state?: string }).stored_state).toBe(
      "not_submitted",
    );
  });
  it("leaves real submissions alone", () => {
    const [row] = withOwnerCompletion([
      {
        submission_state: "submitted",
        owner_completed_at: "2026-12-03T10:00:00Z",
      },
    ]);
    expect(row.submission_state).toBe("submitted");
  });
  it("isn't a grade", () => {
    expect(
      gradeState({
        submission_state: "completed",
        earned_score: null,
        maximum_score: 1,
      } as never).mark,
    ).toBeNull();
  });
});

describe("daily quote", () => {
  it("has a year of distinct quotes, each attributed", () => {
    expect(QUOTES.length).toBeGreaterThanOrEqual(365);
    expect(new Set(QUOTES.map((q) => q.text)).size).toBe(QUOTES.length);
    for (const q of QUOTES) {
      expect(q.text.trim()).not.toBe("");
      expect(q.by.trim()).not.toBe("");
      expect(q.role.trim()).not.toBe("");
    }
  });
  it("changes every day and doesn't repeat within a year", () => {
    const seen = new Set<string>();
    let day = Date.parse("2026-12-03T12:00:00Z");
    for (let i = 0; i < QUOTES.length; i++, day += 86400000)
      seen.add(quoteFor(new Date(day).toISOString().slice(0, 10)).text);
    expect(seen.size).toBe(QUOTES.length);
    expect(quoteFor("2026-12-03")).toEqual(quoteFor("2026-12-03"));
    expect(quoteFor("2026-12-03")).not.toEqual(quoteFor("2026-12-04"));
  });
  it("doesn't show the same person two days running", () => {
    let day = Date.parse("2026-01-01T12:00:00Z");
    for (let i = 0; i < 730; i++, day += 86400000) {
      const a = quoteFor(new Date(day).toISOString().slice(0, 10));
      const b = quoteFor(new Date(day + 86400000).toISOString().slice(0, 10));
      expect(a.by).not.toBe(b.by);
    }
  });
});

describe("quote portraits", () => {
  it("every quote author has a checked portrait", () => {
    const missing = [...new Set(QUOTES.map((q) => q.by))].filter(
      (n) => !PORTRAITS[n],
    );
    expect(missing).toEqual([]);
    for (const [path] of Object.values(PORTRAITS))
      expect(path).toMatch(/^wikipedia\/(commons|en)\//);
  });
});
