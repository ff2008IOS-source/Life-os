import { describe, expect, it } from "vitest";
import { gradeState } from "@/lib/academic-grades";
import { assessmentResult } from "@/lib/academic-display";

describe("graded vs submitted", () => {
  it("a submitted item has no mark, whatever Canvas shows", () => {
    expect(
      gradeState({ earned_score: 0, submission_state: "submitted" }),
    ).toEqual({
      status: "submitted, not graded yet",
      mark: null,
    });
    expect(
      assessmentResult({
        id: "x",
        earned_score: 0,
        maximum_score: 20,
        submission_state: "submitted",
      }),
    ).toBe("Awaiting grade");
  });
  it("only returned (or hand-entered scored) items are graded", () => {
    expect(
      gradeState({ earned_score: 17, submission_state: "returned" }),
    ).toEqual({
      status: "graded",
      mark: 17,
    });
    expect(
      gradeState({ earned_score: 85, submission_state: "unknown" }).status,
    ).toBe("graded");
    expect(
      gradeState({ earned_score: null, submission_state: "unknown" }).status,
    ).toBe("not confirmed");
    expect(
      gradeState({ earned_score: null, submission_state: "not_submitted" })
        .status,
    ).toBe("not submitted");
  });
});
