export type GradeAssessment = {
  id: string;
  category_id: string | null;
  weight: number | null;
  maximum_score: number | null;
  earned_score: number | null;
  dropped: boolean;
  submission_state: string;
  verification_status?: string;
  score_conflict?: boolean;
  title?: string;
};
export type GradeCategory = {
  id: string;
  weight: number | null;
  drop_lowest_count: number;
  aggregation: "unknown" | "points" | "equal_items" | "assessment_weights";
  name?: string;
};

const ORDINAL =
  /\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|\d+(st|nd|rd|th)?|jan(uary)?|feb(ruary)?|mar(ch)?|apr(il)?|may|june?|july?|aug(ust)?|sept?(ember)?|oct(ober)?|nov(ember)?|dec(ember)?)\b/g;
/** "Fifth Practice Exam Question" → "practice exam question". */
const stem = (t: string) =>
  t
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(ORDINAL, " ")
    .replace(/s\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
/**
 * Canvas sometimes syncs a new item without its assignment group. Put it in
 * the category its siblings share ("Fifth Practice Exam Question" goes with
 * the other practice exam questions), or the category named for it. Items
 * that still can't be placed are reported, not guessed.
 */
export function placeUncategorized<T extends GradeAssessment>(
  assessments: T[],
  categories: GradeCategory[],
): T[] {
  const ids = new Set(categories.map((c) => c.id));
  return assessments.map((a) => {
    if ((a.category_id && ids.has(a.category_id)) || !a.title) return a;
    const mine = stem(a.title);
    if (!mine) return a;
    const sibling = new Set(
      assessments
        .filter(
          (b) =>
            b !== a &&
            b.category_id &&
            ids.has(b.category_id) &&
            b.title &&
            stem(b.title) === mine,
        )
        .map((b) => b.category_id!),
    );
    if (sibling.size === 1) return { ...a, category_id: [...sibling][0] };
    const named = categories.filter((c) => c.name && stem(c.name) === mine);
    if (named.length === 1) return { ...a, category_id: named[0].id };
    return a;
  });
}
export type GradeSummary = {
  graded_average: number | null;
  overall_grade: number | null;
  graded_weight: number | null;
  known_scores: number;
  missing_scores: number;
  warnings: string[];
};
/**
 * Canvas reports a 0 on work that's handed in but not marked yet
 * ("submitted", not "graded"/"returned"). That 0 is a placeholder, not a
 * result, so it never counts.
 */
export function awaitingMark(a: {
  earned_score: number | null;
  submission_state?: string;
}) {
  return a.submission_state === "submitted" && a.earned_score === 0;
}
/**
 * What an assessment's status really is, for anything shown to the owner or
 * the AI: only a graded (returned) item has a mark. "Submitted" means handed
 * in and not graded yet, whatever number Canvas shows.
 */
export function gradeState(a: {
  earned_score?: unknown;
  submission_state?: unknown;
}): {
  status:
    | "graded"
    | "submitted, not graded yet"
    | "not submitted"
    | "excused"
    | "done (nothing to submit)"
    | "not confirmed";
  mark: number | null;
} {
  const earned = typeof a.earned_score === "number" ? a.earned_score : null;
  switch (a.submission_state) {
    case "returned":
      return { status: "graded", mark: earned };
    case "submitted":
      return { status: "submitted, not graded yet", mark: null };
    case "excused":
      return { status: "excused", mark: null };
    case "completed":
      return { status: "done (nothing to submit)", mark: null };
    case "not_submitted":
      return { status: "not submitted", mark: null };
    default:
      // Imported or hand-entered results with a score count as graded.
      return earned === null
        ? { status: "not confirmed", mark: null }
        : { status: "graded", mark: earned };
  }
}
/**
 * Coursework the owner marked done counts as done ("completed") where
 * Canvas has no submission of its own; a real submission state wins.
 */
export function withOwnerCompletion<
  T extends { submission_state?: unknown; owner_completed_at?: unknown },
>(rows: T[]): T[] {
  return rows.map((a) =>
    a.owner_completed_at &&
    !["submitted", "returned", "excused"].includes(String(a.submission_state))
      ? {
          ...a,
          submission_state: "completed",
          stored_state: a.submission_state,
        }
      : a,
  );
}
export function withoutPlaceholders<
  T extends { earned_score: number | null; submission_state?: string },
>(rows: T[]): T[] {
  return rows.map((a) => (awaitingMark(a) ? { ...a, earned_score: null } : a));
}

export function academicGrade(
  method: string,
  assessments: GradeAssessment[],
  categories: GradeCategory[] = [],
  evidence: { inventoryComplete: boolean; rulesVerified: boolean } = {
    inventoryComplete: false,
    rulesVerified: false,
  },
): GradeSummary {
  const active = withoutPlaceholders(assessments).filter(
    (a) => !a.dropped && a.submission_state !== "excused",
  );
  const scored = active.filter(
    (a) =>
      a.earned_score !== null &&
      a.maximum_score !== null &&
      a.maximum_score > 0,
  );
  const result: GradeSummary = {
    graded_average: null,
    overall_grade: null,
    graded_weight: null,
    known_scores: scored.length,
    missing_scores: active.length - scored.length,
    warnings: [],
  };
  const finalAllowed =
    evidence.inventoryComplete &&
    evidence.rulesVerified &&
    active.every((a) =>
      ["verified", "user_confirmed"].includes(a.verification_status ?? ""),
    );
  if (!finalAllowed)
    result.warnings.push(
      "Overall grade unavailable: confirm the full assessment inventory, grading rules and score sources. Recorded-score averages are not final course grades.",
    );
  if (!active.length) return result;
  if (active.some((a) => a.score_conflict)) {
    result.warnings.push(
      "Source results conflict; review the original records before calculating standing.",
    );
    return result;
  }
  if (method === "unknown") {
    result.warnings.push(
      "The grading formula is not confirmed. Recorded scores are shown without a course average.",
    );
    return result;
  }
  if (method === "points") {
    // Categories with a drop-lowest rule (e.g. "6 ZAPS, lowest dropped")
    // drop their lowest graded results, as Canvas does.
    const dropped = new Set<string>();
    for (const c of categories)
      if (c.drop_lowest_count > 0) {
        const graded = scored
          .filter((a) => a.category_id === c.id)
          .toSorted(
            (a, b) =>
              a.earned_score! / a.maximum_score! -
              b.earned_score! / b.maximum_score!,
          );
        if (graded.length > c.drop_lowest_count)
          for (const a of graded.slice(0, c.drop_lowest_count))
            dropped.add(a.id);
      }
    const counted = scored.filter((a) => !dropped.has(a.id));
    const earned = counted.reduce((n, a) => n + a.earned_score!, 0),
      maximum = counted.reduce((n, a) => n + a.maximum_score!, 0);
    result.graded_average = maximum ? (earned / maximum) * 100 : null;
    if (finalAllowed && result.missing_scores === 0)
      result.overall_grade = result.graded_average;
    return result;
  }
  if (method === "assessment_weights") {
    const known = scored.filter((a) => a.weight !== null);
    const weight = known.reduce((n, a) => n + a.weight!, 0);
    const earned = known.reduce(
      (n, a) => n + (a.earned_score! / a.maximum_score!) * a.weight!,
      0,
    );
    result.graded_weight = weight;
    result.graded_average = weight ? (earned / weight) * 100 : null;
    const total = active.reduce((n, a) => n + (a.weight ?? 0), 0);
    if (active.some((a) => a.weight === null))
      result.warnings.push("Some assessment weights are unknown.");
    if (Math.abs(total - 100) > 0.001)
      result.warnings.push("Recorded assessment weights do not total 100%.");
    if (
      finalAllowed &&
      !result.missing_scores &&
      active.every((a) => a.weight !== null) &&
      Math.abs(total - 100) < 0.001
    )
      result.overall_grade = earned;
    return result;
  }
  if (method === "category_weights") {
    if (!categories.length) {
      result.warnings.push(
        "Every included assessment needs a configured grading category.",
      );
      return result;
    }
    const placed = placeUncategorized(active, categories);
    const loose = placed.filter(
      (a) => !a.category_id || !categories.some((c) => c.id === a.category_id),
    );
    if (loose.length)
      result.warnings.push(
        `${loose.length} item${loose.length === 1 ? " isn't" : "s aren't"} in a grading category yet, so ${loose.length === 1 ? "it's" : "they're"} left out: ${loose.map((a) => a.title ?? "untitled").join(", ")}.`,
      );
    active.splice(
      0,
      active.length,
      ...placed.filter((a) => !loose.includes(a)),
    );
    let weighted = 0,
      covered = 0,
      complete = true;
    for (const category of categories) {
      let items = active.filter((a) => a.category_id === category.id);
      if (!items.length) {
        complete = false;
        continue;
      }
      if (category.aggregation === "unknown" || category.weight === null) {
        result.warnings.push("A category formula or weight is unknown.");
        complete = false;
        continue;
      }
      const missing = items.some(
        (a) => a.earned_score === null || !a.maximum_score,
      );
      if (missing) complete = false;
      if (category.drop_lowest_count) {
        if (missing) {
          result.warnings.push(
            "Dropped-lowest rules cannot be finalized until all category scores are known.",
          );
          continue;
        }
        items = items
          .toSorted(
            (a, b) =>
              a.earned_score! / a.maximum_score! -
              b.earned_score! / b.maximum_score!,
          )
          .slice(category.drop_lowest_count);
      }
      const known = items.filter(
        (a) => a.earned_score !== null && !!a.maximum_score,
      );
      if (!known.length) {
        complete = false;
        continue;
      }
      let fraction: number | null = null;
      if (category.aggregation === "points")
        fraction =
          known.reduce((n, a) => n + a.earned_score!, 0) /
          known.reduce((n, a) => n + a.maximum_score!, 0);
      if (category.aggregation === "equal_items")
        fraction =
          known.reduce((n, a) => n + a.earned_score! / a.maximum_score!, 0) /
          known.length;
      if (category.aggregation === "assessment_weights") {
        if (items.some((a) => a.weight === null)) {
          result.warnings.push(
            "A within-category assessment weight is missing.",
          );
          complete = false;
          continue;
        }
        const total = known.reduce((n, a) => n + a.weight!, 0);
        fraction = total
          ? known.reduce(
              (n, a) => n + (a.earned_score! / a.maximum_score!) * a.weight!,
              0,
            ) / total
          : null;
      }
      if (fraction !== null) {
        weighted += fraction * category.weight;
        covered += category.weight;
      }
    }
    result.graded_average = covered ? (weighted / covered) * 100 : null;
    result.graded_weight = covered;
    if (
      Math.abs(categories.reduce((n, c) => n + (c.weight ?? 0), 0) - 100) >
      0.001
    ) {
      result.warnings.push("Category weights do not total 100%.");
      complete = false;
    }
    if (finalAllowed && complete && Math.abs(covered - 100) < 0.001)
      result.overall_grade = weighted;
    return result;
  }
  return result;
}

/**
 * The parts of a course grade at their syllabus weights, for the grade
 * ring: each weighted assessment (or, for category rules, each weighted
 * category) with the fraction earned so far, or null when nothing in it is
 * scored. Display only; the grade itself is `academicGrade`.
 */
export function gradeParts(
  method: string,
  assessments: (GradeAssessment & { title?: string })[],
  categories: (GradeCategory & { name?: string })[] = [],
): { label: string; weight: number; score: number | null }[] {
  const active = withoutPlaceholders(assessments).filter(
    (a) => !a.dropped && a.submission_state !== "excused",
  );
  const fraction = (a: GradeAssessment) =>
    a.earned_score !== null && a.maximum_score && a.maximum_score > 0
      ? Math.max(0, Math.min(1, a.earned_score / a.maximum_score))
      : null;
  if (method === "assessment_weights")
    return active
      .filter((a) => (a.weight ?? 0) > 0)
      .map((a) => ({
        label: a.title ?? "Assessment",
        weight: a.weight!,
        score: fraction(a),
      }));
  const placed = placeUncategorized(active, categories);
  return categories
    .filter((c) => (c.weight ?? 0) > 0)
    .map((c) => {
      const scored = placed
        .filter((a) => a.category_id === c.id)
        .map(fraction)
        .filter((f): f is number => f !== null);
      return {
        label: c.name ?? "Category",
        weight: c.weight!,
        score: scored.length
          ? scored.reduce((n, f) => n + f, 0) / scored.length
          : null,
      };
    });
}
