/**
 * Which course (and topic) a study session belongs to, from what the owner
 * wrote about it. Course codes count most, then words from the course's
 * title and its study topics. Pure, so the matching is tested directly.
 */
export type MatchCourse = { id: string; code: string; title?: string | null };
export type MatchTopic = { id: string; course_id: string; title: string };
export type StudyMatch = {
  course_id: string | null;
  topic_id: string | null;
  /** The words that decided it, for the "why" line. */
  because: string[];
  sure: boolean;
};

const STOP = new Set(
  "a an and are as at be but by for from had have i in into is it its me my of on or our so than that the their them then there these this to was were what when which with you your did do done went also just some more about over under how why study studied studying review reviewed reviewing practice practiced notes lecture lectures reading read readings chapter chapters unit units week weeks exam exams midterm final quiz questions question problem problems set sets hours hour minutes mins".split(
    " ",
  ),
);
/** Everyday names for subject prefixes. */
const SUBJECT: Record<string, string[]> = {
  psyc: ["psych", "psychology"],
  phil: ["philosophy", "philo"],
  geog: ["geography", "geo"],
  econ: [
    "economics",
    "econ",
    "macro",
    "micro",
    "macroeconomics",
    "microeconomics",
  ],
  math: ["math", "maths", "calculus", "calc", "algebra"],
  stat: ["stats", "statistics"],
  bus: ["business"],
  cmpt: ["computing", "programming", "coding"],
  engl: ["english"],
  hist: ["history"],
  bisc: ["biology", "bio"],
  chem: ["chemistry", "chem"],
  phys: ["physics"],
};

const words = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w))
    .map((w) => w.replace(/(ies|es|s)$/, (m) => (m === "ies" ? "y" : "")));

export function matchStudy(
  text: string,
  courses: MatchCourse[],
  topics: MatchTopic[],
): StudyMatch {
  const lower = text.toLowerCase();
  const said = new Set(words(text));
  const scores = courses.map((c) => {
    let score = 0;
    const because: string[] = [];
    const [prefix, number] = c.code.toLowerCase().split(/\s+/);
    const compact = c.code.toLowerCase().replace(/\s+/g, "");
    if (
      lower.includes(c.code.toLowerCase()) ||
      lower.replace(/\s+/g, "").includes(compact)
    ) {
      score += 10;
      because.push(c.code);
    } else {
      // "115" on its own, or the subject ("econ", "psych") on its own.
      if (number && new RegExp(`\\b${number}\\b`).test(lower)) {
        score += 4;
        because.push(number);
      }
      const names = [prefix, ...(SUBJECT[prefix] ?? [])];
      const name = names.find((n) => new RegExp(`\\b${n}\\b`).test(lower));
      if (name) {
        score += 3;
        because.push(name);
      }
    }
    for (const w of words(c.title ?? ""))
      if (said.has(w)) {
        score += 2;
        because.push(w);
      }
    let topic: { id: string; hits: number } | null = null;
    for (const t of topics.filter((t) => t.course_id === c.id)) {
      const hits = words(t.title).filter((w) => said.has(w));
      if (hits.length) {
        score += hits.length;
        because.push(...hits);
        if (!topic || hits.length > topic.hits)
          topic = { id: t.id, hits: hits.length };
      }
    }
    return {
      course: c,
      score,
      because: [...new Set(because)],
      topic: topic && topic.hits >= 2 ? topic.id : null,
    };
  });
  scores.sort((a, b) => b.score - a.score);
  const [best, second] = scores;
  if (!best || best.score === 0)
    return { course_id: null, topic_id: null, because: [], sure: false };
  return {
    course_id: best.course.id,
    topic_id: best.topic,
    because: best.because.slice(0, 4),
    sure: best.score >= 4 && best.score >= (second?.score ?? 0) * 2,
  };
}
