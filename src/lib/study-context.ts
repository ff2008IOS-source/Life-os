/**
 * What you're studying for, and which topics belong to it.
 *
 * A course's exams come from its assessments ("Exam 1 — October 9",
 * "Midterm 2", "Final exam"), deduplicated by number. The active exam is the
 * next one not yet written; you can always pick another.
 *
 * A topic belongs to an exam when it's linked to it (assessment_id), or,
 * failing that, when its title or notes name the exam ("Exam 1 prep",
 * "Mid 2", "mt 2 sp19", "Midterm 2 solutions"). Otherwise it's unassigned.
 *
 * Ranking puts context before wording: a topic on the exam you're studying
 * for always beats an earlier exam's topic, however similar the words. Text
 * similarity, review need and recent study order topics within a group.
 * Pure, so every rule is tested.
 */

import { hasPassed, isSettled, moment } from "./assessment-lifecycle";

export type ContextAssessment = {
  id: string;
  course_id: string;
  title: string;
  due_at?: string | null;
  due_date?: string | null;
  /** Has a mark. */
  graded?: boolean;
  submission_state?: string | null;
  owner_completed_at?: string | null;
};
export type ContextTopic = {
  id: string;
  course_id: string;
  title: string;
  notes?: string | null;
  mastery?: string | null;
  suggestion_state?: string | null;
  assessment_id?: string | null;
};
export type CourseExam = {
  /** Stable key: "n:3", "final", or "a:<id>" for an unnumbered one. */
  key: string;
  /** Every assessment row that is this exam (duplicates merge). */
  ids: string[];
  /** The row to link new topics and sessions to (the dated one). */
  id: string;
  course_id: string;
  title: string;
  number: number | null;
  final: boolean;
  when: number | null;
  written: boolean;
};

const EXAM =
  /\b(?:final(?:\s+exam)?|exam|midterm|mid-term|knowledge\s+test|test)\b/i;
const NOT_AN_EXAM =
  /\b(make-?ups?|practice|mock|warm-?up|prep|review|solutions?|answer key|multiple choice|short answer|retrieval|kit|reflection|survey|wrapper)\b/i;
/** "Exam 3", "Midterm 2", "Mid 2", "mt 2", "Test 1", "Exam #2". */
const EXAM_NUMBER =
  /\b(?:exam|midterm|mid-term|mid|mt|knowledge\s+test|test)\s*#?\s*(\d{1,2})\b/i;
const FINAL = /\bfinal\b/i;

// Vancouver dates with daylight saving (a fixed −07:00 was an hour off all
// winter); written = graded, marked written, or its day/time has passed.
const dueOf = (a: ContextAssessment) => moment(a)?.at ?? null;

/** A course's exams in order: numbered first (1, 2, 3…), then the final. */
export function courseExams(
  courseId: string,
  assessments: ContextAssessment[],
  now: number,
): CourseExam[] {
  const out: CourseExam[] = [];
  for (const a of assessments) {
    if (a.course_id !== courseId) continue;
    if (!EXAM.test(a.title) || NOT_AN_EXAM.test(a.title)) continue;
    const final = FINAL.test(a.title);
    const number = final
      ? null
      : Number(a.title.match(EXAM_NUMBER)?.[1] ?? NaN) || null;
    const key = final ? "final" : number ? `n:${number}` : `a:${a.id}`;
    const when = dueOf(a);
    const written =
      !!a.graded || isSettled(a) || hasPassed(a, new Date(now));
    const same = out.find((e) => e.key === key);
    if (same) {
      same.ids.push(a.id);
      if (same.when === null && when !== null) {
        same.when = when;
        same.id = a.id;
        same.title = a.title;
      }
      same.written = same.written || written;
      continue;
    }
    out.push({
      key,
      ids: [a.id],
      id: a.id,
      course_id: courseId,
      title: a.title,
      number,
      final,
      when,
      written,
    });
  }
  const rank = (e: CourseExam) =>
    e.final ? 1000 : (e.number ?? 500 + (e.when ?? 0) / 1e13);
  return out.sort((a, b) => rank(a) - rank(b));
}

/** The exam you're most likely studying for: the next one not yet written. */
export function activeExam(exams: CourseExam[], now: number) {
  const open = exams.filter((e) => !e.written);
  const dated = open
    .filter((e) => e.when !== null && e.when >= now - 86_400_000)
    .sort((a, b) => a.when! - b.when!);
  if (dated[0]) return dated[0];
  // Nothing dated: the earliest unwritten exam after the last written one.
  const lastWritten = Math.max(
    -1,
    ...exams.map((e, i) => (e.written ? i : -1)),
  );
  return exams.slice(lastWritten + 1).find((e) => !e.written) ?? null;
}

/** Which of the course's exams a topic belongs to, if any can be told. */
export function topicExam(
  topic: ContextTopic,
  exams: CourseExam[],
): CourseExam | null {
  if (topic.assessment_id) {
    const linked = exams.find((e) => e.ids.includes(topic.assessment_id!));
    if (linked) return linked;
  }
  const text = `${topic.title}\n${topic.notes ?? ""}`;
  const n = Number(text.match(EXAM_NUMBER)?.[1] ?? NaN);
  if (n) return exams.find((e) => e.number === n) ?? null;
  if (/\bfinal\b/i.test(text)) return exams.find((e) => e.final) ?? null;
  return null;
}

const STOP = new Set(
  "a an and the of to in on for with by vs v or at from as is are be into its it this that".split(
    " ",
  ),
);
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const tokens = (s: string) =>
  normalize(s)
    .split(" ")
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map((w) =>
      w.length > 4 && w.endsWith("ies")
        ? w.slice(0, -3) + "y"
        : w.length > 3 && w.endsWith("s") && !w.endsWith("ss")
          ? w.slice(0, -1)
          : w,
    );
const grams = (s: string) => {
  const t = ` ${normalize(s)} `;
  const out = new Map<string, number>();
  for (let i = 0; i < t.length - 2; i++) {
    const g = t.slice(i, i + 3);
    out.set(g, (out.get(g) ?? 0) + 1);
  }
  return out;
};
/** Dice similarity of letter triples, 0–1: tolerant of typos and plurals. */
export function similarity(a: string, b: string) {
  const x = grams(a),
    y = grams(b);
  let both = 0,
    total = 0;
  for (const [g, n] of x) {
    both += Math.min(n, y.get(g) ?? 0);
    total += n;
  }
  for (const n of y.values()) total += n;
  return total ? (2 * both) / total : 0;
}

/**
 * How well a search matches a topic title, 0–1. Whole words and word
 * starts ("multi" → "multiplier") count most; letter triples catch typos.
 */
export function textScore(query: string, title: string) {
  const q = tokens(query);
  if (!q.length) return 0;
  const t = tokens(title);
  let hit = 0;
  for (const w of q)
    if (t.includes(w)) hit += 1;
    else if (w.length >= 3 && t.some((x) => x.startsWith(w))) hit += 0.8;
    else if (t.some((x) => x.length >= 4 && w.startsWith(x))) hit += 0.6;
    else if (w.length >= 4 && t.some((x) => similarity(w, x) >= 0.4))
      hit += 0.5;
  const words = hit / q.length;
  return Math.min(1, 0.7 * words + 0.3 * similarity(query, title));
}

export type RankGroup = "this_exam" | "unassigned" | "other_exam";
export type RankedTopic<T extends ContextTopic> = {
  topic: T;
  exam: CourseExam | null;
  group: RankGroup;
  score: number;
  /** 0–1 text match against the search (0 with no search). */
  match: number;
};

const NEED: Record<string, number> = {
  needs_review: 6,
  practicing: 4,
  unstudied: 3,
  mastered: 0,
};

/**
 * Topics of one course for the logging search, best first.
 *
 * Context first: on the selected exam (or anything, for the final or "not
 * for an exam") > not tied to an exam > another exam's topic. Within a
 * group: how well the search matches, then review need, then a small,
 * capped boost for topics studied in the last two weeks.
 */
export function rankTopics<T extends ContextTopic>(input: {
  topics: T[];
  courseId: string;
  exams: CourseExam[];
  /** The exam being studied for; null = not for a particular exam. */
  examKey: string | null;
  query: string;
  /** topic id → epoch ms of the last session that covered it. */
  lastStudied?: Record<string, number>;
  now: number;
}): RankedTopic<T>[] {
  const selected = input.exams.find((e) => e.key === input.examKey) ?? null;
  const q = input.query.trim();
  const out: RankedTopic<T>[] = [];
  for (const t of input.topics) {
    if (t.course_id !== input.courseId || t.suggestion_state === "dismissed")
      continue;
    const exam = topicExam(t, input.exams);
    const group: RankGroup =
      !selected || selected.final
        ? exam
          ? "this_exam"
          : "unassigned"
        : exam?.key === selected.key
          ? "this_exam"
          : exam
            ? "other_exam"
            : "unassigned";
    const match = q ? textScore(q, t.title) : 0;
    // With a search, weak matches drop out instead of cluttering the list.
    if (q && match < 0.34) continue;
    const base = group === "this_exam" ? 300 : group === "unassigned" ? 200 : 0;
    const last = input.lastStudied?.[t.id];
    const recent =
      last && input.now - last < 14 * 86_400_000
        ? 4 * (1 - (input.now - last) / (14 * 86_400_000))
        : 0;
    const score =
      base +
      match * 100 +
      (NEED[t.mastery ?? "unstudied"] ?? 0) +
      recent -
      (t.suggestion_state === "suggested" ? 2 : 0);
    out.push({ topic: t, exam, group, score, match });
  }
  return out.sort((a, b) => b.score - a.score);
}

/**
 * An existing topic a new title would duplicate: same words in any order,
 * or nearly the same spelling.
 */
export function duplicateOf<T extends ContextTopic>(
  title: string,
  topics: T[],
  courseId: string,
): T | null {
  const want = tokens(title).sort().join(" ");
  if (!want) return null;
  let best: { t: T; s: number } | null = null;
  for (const t of topics) {
    if (t.course_id !== courseId || t.suggestion_state === "dismissed")
      continue;
    if (tokens(t.title).sort().join(" ") === want) return t;
    const s = similarity(title, t.title);
    if (s >= 0.82 && (!best || s > best.s)) best = { t, s };
  }
  return best?.t ?? null;
}

/** "Exam 3 · today", "Exam 2 · written", "Final · Dec 14". */
export function examLabel(
  e: CourseExam,
  now: number,
  zone = "America/Vancouver",
) {
  const name = e.final ? "Final" : e.number ? `Exam ${e.number}` : e.title;
  if (e.written) return `${name} · written`;
  if (e.when === null) return `${name} · date not set`;
  const day = (ms: number) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(ms);
  if (day(e.when) === day(now)) return `${name} · today`;
  if (day(e.when) === day(now + 86_400_000)) return `${name} · tomorrow`;
  return `${name} · ${new Intl.DateTimeFormat("en-CA", { timeZone: zone, month: "short", day: "numeric" }).format(e.when)}`;
}

/**
 * The module or unit a topic sits in, from its notes: "Unit / Week: Week 9"
 * from an import, or "Banking operations" from "Banking operations · From
 * Midterm 2.pdf". Null when the notes don't say.
 */
export function topicModule(t: { notes?: string | null }) {
  const notes = t.notes ?? "";
  const unit = notes.match(/Unit\s*\/\s*Week:\s*([^\n|]+)/i)?.[1]?.trim();
  if (unit) return unit.slice(0, 60);
  const from = notes.match(/^([^\n·]{2,60})\s·\sFrom\s/);
  if (from && !/^\d+$/.test(from[1].trim())) return from[1].trim();
  return null;
}
