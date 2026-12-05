import {
  hasPassed,
  isSettled,
  moment,
  type LifecycleInput,
} from "./assessment-lifecycle";
/**
 * Study topics follow the exam calendar. A topic whose exam has already been
 * written is set aside; it comes back only when that course's next exam is
 * the final. Courses with the nearest exam come first.
 *
 * How a topic is tied to an exam, from its title and notes:
 * - "Exam 2 scope", "Midterm 2", "Mid 2", "mt 2", "Test 1", "Exam 1 prep"
 *   name the exam directly;
 * - "Chapter 4" / "Unit 3" / "Module 2" is tied to the course's coursework
 *   that names the same chapter: if an exam was written after that work was
 *   due, the chapter has been tested.
 * Anything else is unknown and stays.
 */
export type TimingAssessment = {
  course_id: string;
  title: string;
  due_at: string | null;
  due_date: string | null;
  graded: boolean;
};
export type TimingEvent = { course_id: string; title: string; start: number };
export type TimingTopic = {
  course_id: string;
  title: string;
  notes?: string | null;
};
export type Exam = {
  course_id: string;
  title: string;
  number: number | null;
  final: boolean;
  /** Epoch ms, or null when the date isn't set. */
  when: number | null;
  written: boolean;
};

const EXAM =
  /\b(?:final(?:\s+exam)?|exam|midterm|mid-term|knowledge\s+test|test)\b/i;
const NOT_AN_EXAM =
  /\b(make-?ups?|practice|mock|warm-?up|prep|review|solutions?|answer key|multiple choice|short answer|retrieval|kit)\b/i;
const EXAM_NUMBER =
  /\b(?:exam|midterm|mid-term|mid|mt|knowledge\s+test|test)\s*#?\s*(\d{1,2})\b/i;
const UNIT = /\b(chapter|ch\.?|unit|module|week)\s*(\d{1,2})\b/i;

// Vancouver dates with daylight saving, as everywhere else.
const dueOf = (a: { due_at: string | null; due_date: string | null }) =>
  moment(a)?.at ?? null;

/** The exams of each course, from assessments and exam entries on the calendar. */
export function courseExams(
  assessments: TimingAssessment[],
  events: TimingEvent[],
  now: number,
): Exam[] {
  const out: Exam[] = [];
  const add = (
    course_id: string,
    title: string,
    when: number | null,
    graded: boolean,
  ) => {
    if (!EXAM.test(title) || NOT_AN_EXAM.test(title)) return;
    const final = /\bfinal\b/i.test(title);
    const number = final
      ? null
      : Number(title.match(EXAM_NUMBER)?.[1] ?? NaN) || null;
    const same = out.find(
      (e) =>
        e.course_id === course_id &&
        e.final === final &&
        e.number === number &&
        (number !== null || final),
    );
    const written = graded || (when !== null && when < now);
    if (same) {
      same.when = same.when ?? when;
      same.written = same.written || written;
      return;
    }
    out.push({ course_id, title, number, final, when, written });
  };
  for (const a of assessments)
    add(
      a.course_id,
      a.title,
      dueOf(a),
      // A written exam (marked, or its day has passed) counts as tested.
      a.graded ||
        isSettled(a as LifecycleInput) ||
        hasPassed(a, new Date(now)),
    );
  for (const e of events) add(e.course_id, e.title, e.start, false);
  return out;
}

export type TopicTiming = {
  show: boolean;
  /** Why it's shown (or set aside), in plain words. */
  reason: string;
  /** When the course's next dated exam is, for ordering. */
  nextExam: number | null;
};

export function topicTiming(
  topic: TimingTopic,
  exams: Exam[],
  assessments: TimingAssessment[],
  now: number,
): TopicTiming {
  const mine = exams.filter((e) => e.course_id === topic.course_id);
  const upcoming = mine
    .filter((e) => !e.written && e.when !== null && e.when >= now)
    .sort((a, b) => a.when! - b.when!);
  const next = upcoming[0] ?? null;
  const text = `${topic.title} ${topic.notes ?? ""}`;
  let tested: Exam | null = null;
  const n = Number(text.match(EXAM_NUMBER)?.[1] ?? NaN);
  if (n)
    tested = mine.find((e) => !e.final && e.number === n && e.written) ?? null;
  if (!tested) {
    const unit = text.match(UNIT);
    if (unit) {
      const word = unit[1].toLowerCase().startsWith("ch")
        ? "chapter"
        : unit[1].toLowerCase();
      const pattern = new RegExp(`\\b${word}\\s*${unit[2]}\\b`, "i");
      const taught = assessments
        .filter(
          (a) =>
            a.course_id === topic.course_id &&
            pattern.test(a.title) &&
            !EXAM.test(a.title),
        )
        .map(dueOf)
        .filter((d): d is number => d !== null)
        .sort((a, b) => a - b)[0];
      if (taught !== undefined)
        tested =
          mine
            .filter(
              (e) =>
                e.written && e.when !== null && e.when >= taught && !e.final,
            )
            .sort((a, b) => a.when! - b.when!)[0] ?? null;
    }
  }
  const nextExam = next?.when ?? null;
  // Only what an upcoming, dated assessment will test.
  if (!next)
    return { show: false, reason: "No upcoming exam with a date", nextExam };
  // A final covers the course, tested units included.
  if (next.final)
    return { show: true, reason: `Final prep: ${next.title}`, nextExam };
  if (tested)
    return {
      show: false,
      reason: `Already tested in ${tested.title}`,
      nextExam,
    };
  // Named for the next exam ("Exam 3", "Midterm 2" practice), or taught
  // since the last written exam: that's what the next exam covers.
  if (n && next.number === n)
    return { show: true, reason: `On ${next.title}`, nextExam };
  const unit = text.match(UNIT);
  if (unit) {
    const word = unit[1].toLowerCase().startsWith("ch")
      ? "chapter"
      : unit[1].toLowerCase();
    const pattern = new RegExp(`\\b${word}\\s*${unit[2]}\\b`, "i");
    const taught = assessments
      .filter(
        (a) =>
          a.course_id === topic.course_id &&
          pattern.test(a.title) &&
          !EXAM.test(a.title),
      )
      .map(dueOf)
      .filter((d): d is number => d !== null)
      .sort((a, b) => a - b)[0];
    const lastWritten = mine
      .filter((e) => e.written && e.when !== null)
      .sort((a, b) => b.when! - a.when!)[0];
    if (
      taught !== undefined &&
      (!lastWritten || taught > lastWritten.when!) &&
      taught <= next.when!
    )
      return { show: true, reason: `On ${next.title}`, nextExam };
  }
  return {
    show: false,
    reason: `Not shown to be on ${next.title}`,
    nextExam,
  };
}

/** Topics worth reviewing now, nearest exam first. */
export function timedTopics<T extends TimingTopic>(
  topics: T[],
  assessments: TimingAssessment[],
  events: TimingEvent[],
  now: number,
): (T & { reason: string })[] {
  const exams = courseExams(assessments, events, now);
  return topics
    .map((t) => ({ t, timing: topicTiming(t, exams, assessments, now) }))
    .filter((x) => x.timing.show)
    .sort(
      (a, b) =>
        (a.timing.nextExam ?? Infinity) - (b.timing.nextExam ?? Infinity),
    )
    .map((x) => ({ ...x.t, reason: x.timing.reason }));
}
