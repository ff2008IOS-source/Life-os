import { describe, expect, it } from "vitest";
import {
  academicGrade,
  placeUncategorized,
  type GradeAssessment,
  type GradeCategory,
} from "@/lib/academic-grades";

const cat = (
  id: string,
  name: string,
  weight: number,
  drop = 0,
): GradeCategory => ({
  id,
  name,
  weight,
  drop_lowest_count: drop,
  aggregation: "points",
});
const a = (
  id: string,
  title: string,
  category_id: string | null,
  earned: number | null,
  max: number | null,
  state = "returned",
  dropped = false,
): GradeAssessment => ({
  id,
  title,
  category_id,
  earned_score: earned,
  maximum_score: max,
  submission_state: state,
  dropped,
  weight: null,
  verification_status: "verified",
});

describe("category-weighted grade with a Canvas item missing its group", () => {
  const categories = [
    cat("cj", "Clifford/James Writing Assignment", 30, 1),
    cat("pq", "Practice Exam Questions", 10),
    cat("cc", "Churchland/Chisholm Writing Assignment", 30),
    cat("fe", "Final exam", 30),
  ];
  const rows = [
    a("1", "First Session (Sep 29)", "cj", 8, 8),
    a("2", "Second Session (Oct 13)", "cj", 11, 12),
    a("3", "Third Session", "cj", 0, 20),
    a("4", "Practice Exam Question, Oct 5-6", "pq", 2, 2),
    a("5", "Second Practice Exam Question", "pq", null, 2, "submitted"),
    a("6", "Fifth Practice Exam Question", null, null, 2, "submitted"),
    a("7", "Nov 24 Writing Assignment", "cc", 0, 20, "submitted"),
    a("8", "Final exam", "fe", null, null, "unknown"),
    a("9", "First paper", null, null, null, "unknown", true),
  ];
  it("places the item with its siblings", () => {
    const placed = placeUncategorized(rows, categories);
    expect(placed.find((r) => r.id === "6")!.category_id).toBe("pq");
  });
  it("calculates the grade so far from the syllabus weights", () => {
    const g = academicGrade("category_weights", rows, categories, {
      inventoryComplete: false,
      rulesVerified: true,
    });
    // Clifford/James: lowest (0/20) dropped → 19/20 = 95% × 30
    // Practice questions: 2/2 = 100% × 10; the rest aren't marked yet.
    expect(g.graded_weight).toBe(40);
    expect(g.graded_average).toBeCloseTo(((0.95 * 30 + 10) / 40) * 100, 5);
    expect(g.overall_grade).toBeNull();
  });
  it("leaves out, and names, items it can't place", () => {
    const g = academicGrade(
      "category_weights",
      [...rows, a("10", "Bonus reflection", null, 5, 5)],
      categories,
      { inventoryComplete: false, rulesVerified: true },
    );
    expect(g.graded_average).not.toBeNull();
    expect(g.warnings.join(" ")).toContain("Bonus reflection");
  });
});
