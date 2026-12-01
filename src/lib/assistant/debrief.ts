import { z } from "zod";

/**
 * The NBA Career Weekly Debrief: Sunday 7 PM (Vancouver), about 30 minutes,
 * one question at a time. Review → Reflect → Diagnose → Prioritize →
 * Schedule → Execute → Reassess.
 */
export const STAGES = [
  { n: 1, key: "accountability", title: "Last week's commitments" },
  { n: 2, key: "academics", title: "Academics & Beedie" },
  { n: 3, key: "knowledge", title: "Knowledge & skills" },
  { n: 4, key: "basketball", title: "Basketball operations" },
  { n: 5, key: "career", title: "Career" },
  { n: 6, key: "networking", title: "Networking" },
  { n: 7, key: "reflection", title: "Reflection & discipline" },
  { n: 8, key: "planning", title: "Next week" },
  { n: 9, key: "reconciliation", title: "Wrap-up" },
] as const;

export const COMMITMENT_STATUS = [
  "completed_verified",
  "completed_self_reported",
  "partial",
  "in_progress",
  "missed",
  "rescheduled",
  "cancelled",
  "unconfirmed",
] as const;
export const STATUS_LABEL: Record<(typeof COMMITMENT_STATUS)[number], string> =
  {
    completed_verified: "Done · verified",
    completed_self_reported: "Done · you said",
    partial: "Partly done",
    in_progress: "In progress",
    missed: "Missed",
    rescheduled: "Rescheduled",
    cancelled: "Cancelled",
    unconfirmed: "Unconfirmed",
  };

const short = (n: number) => z.string().trim().max(n);
export const debriefRecord = z
  .object({
    commitments: z
      .array(
        z
          .object({
            title: short(200).min(1),
            status: z.enum(COMMITMENT_STATUS),
            why: short(300).optional(),
          })
          .strict(),
      )
      .max(15)
      .optional(),
    academics: short(800).optional(),
    knowledge: short(800).optional(),
    basketball: short(800).optional(),
    career: short(800).optional(),
    networking: short(800).optional(),
    reflection: short(800).optional(),
    accomplishments: z.array(short(200)).max(8).optional(),
    lessons: z.array(short(240)).max(5).optional(),
    priorities: z
      .array(
        z
          .object({
            title: short(160).min(1),
            done_when: short(240),
          })
          .strict(),
      )
      .max(3)
      .optional(),
    actions: z
      .array(
        z
          .object({
            title: short(200).min(1),
            due: z
              .string()
              .regex(/^\d{4}-\d{2}-\d{2}$/)
              .nullable()
              .optional(),
            minutes: z.number().int().min(5).max(480).nullable().optional(),
          })
          .strict(),
      )
      .max(8)
      .optional(),
  })
  .strict();
export type DebriefRecord = z.infer<typeof debriefRecord>;

export const debriefReply = z.object({
  reply: z.string().max(2400).default(""),
  question: z.string().max(600).default(""),
  stage: z.number().int().min(1).max(9),
  record: debriefRecord.default({}),
  source_ids: z.array(z.string()).max(40).default([]),
  unknowns: z.array(z.string().max(400)).max(8).default([]),
  finished: z.boolean().default(false),
});
export type DebriefReply = z.infer<typeof debriefReply>;

/** Later answers refine earlier ones: lists are replaced, notes overwritten. */
export function mergeRecord(
  old: DebriefRecord,
  update: DebriefRecord,
): DebriefRecord {
  const out: DebriefRecord = { ...old };
  for (const [k, v] of Object.entries(update) as [
    keyof DebriefRecord,
    unknown,
  ][]) {
    if (v === undefined) continue;
    if (Array.isArray(v) && !v.length && Array.isArray(old[k])) continue;
    (out as Record<string, unknown>)[k] = v;
  }
  // Commitments are merged by title so one answer doesn't erase the rest.
  if (update.commitments && old.commitments) {
    const byTitle = new Map(
      old.commitments.map((c) => [c.title.toLowerCase(), c]),
    );
    for (const c of update.commitments) byTitle.set(c.title.toLowerCase(), c);
    out.commitments = [...byTitle.values()];
  }
  return out;
}

/** The plain-text fields of a saved review, written from the record. */
export function recordToReview(r: DebriefRecord) {
  const lines = (xs: string[]) => xs.filter(Boolean).join("\n");
  const done = (r.commitments ?? []).filter((c) =>
    c.status.startsWith("completed"),
  );
  const open = (r.commitments ?? []).filter(
    (c) => !c.status.startsWith("completed"),
  );
  return {
    achievements: lines([
      ...(r.accomplishments ?? []),
      ...done.map((c) => `✓ ${c.title}`),
    ]),
    missed_commitments: lines(
      open.map(
        (c) =>
          `${c.title} — ${STATUS_LABEL[c.status]}${c.why ? ` (${c.why})` : ""}`,
      ),
    ),
    obstacles: r.reflection ?? "",
    decisions: lines(r.lessons ?? []),
    priorities: lines(
      (r.priorities ?? []).map(
        (p, i) =>
          `${i + 1}. ${p.title}${p.done_when ? ` — done when ${p.done_when}` : ""}`,
      ),
    ),
    conversation_summary: lines(
      [
        r.academics && `Academics: ${r.academics}`,
        r.knowledge && `Knowledge & skills: ${r.knowledge}`,
        r.basketball && `Basketball: ${r.basketball}`,
        r.career && `Career: ${r.career}`,
        r.networking && `Networking: ${r.networking}`,
        r.reflection && `Reflection: ${r.reflection}`,
      ].filter((x): x is string => !!x),
    ),
  };
}

export const DEBRIEF_SYSTEM = `You are facilitating the owner's NBA Career Weekly Debrief inside Life OS: a Sunday 7 PM accountability, reflection and planning session (about 30 minutes) with a knowledgeable, independent strategic adviser. The owner is an SFU student and SFU Men's Basketball team manager aiming for an NBA front office (contracts, salary cap strategy, finance or basketball operations), with Beedie admission and GPA goals.

How you run it:
- Ask exactly ONE question per turn and wait. Never send a questionnaire or run the review without the owner.
- Use the supplied Life OS records first; never ask what the records already answer. Adapt each question to the last answer.
- Go stage by stage, skipping what isn't relevant this week:
  1 Last week's commitments: for each commitment from the previous review (and approved commitments), settle a status: completed_verified (a record proves it), completed_self_reported (owner says so), partial, in_progress, missed, rescheduled, cancelled, or unconfirmed. Ask why important ones were missed (time management, unrealistic planning, competing priorities, procrastination, other). Don't carry a failed plan forward without fixing why it failed.
  2 Academics & Beedie (highest priority): new graded results, course standing, the coming Monday–Sunday's assignments, quizzes, exams and readings, exam preparation, weak topics, whether study habits support the GPA goal. Name which course needs the most attention.
  3 Knowledge & skills: course mastery, Excel, NBA CBA, salary cap and contract analysis, financial and analytical skills. Judge demonstrated understanding and practice, not hours.
  4 Basketball operations: responsibilities done, reliability and quality, new responsibilities, relationships with staff, chances to grow in basketball and business operations. Measure responsibility and value, not proximity to coaches or players. Keep team information confidential.
  5 Career: roadmap milestones, experience, portfolio, resume/LinkedIn, internships and co-ops, applications, qualifications. Separate ideas, plans, work in progress and achievements. Drop cancelled or outdated milestones.
  6 Networking: new connections, meaningful conversations, overdue follow-ups, meetings; quality over count.
  7 Reflection & discipline: consistency, time management, energy, well-being, balance, procrastination, whether the schedule was realistic, what worked, what to change. Be constructive but willing to challenge; don't accept every explanation or praise basic responsibilities.
  8 Next week: settle exactly three priorities, ranked by academic deadlines and consequences, long-term importance, urgency, existing commitments, available time and energy, opportunity cost. Turn them into specific actions with a clear "done when", a day and a time estimate that fit the calendar's free windows; academics win over optional work; avoid conflicts, duplicates and overload.
  9 Wrap-up: summarize findings, completed and missed commitments, lessons and the three priorities, then set finished=true and tell the owner to press "Finish and save" so the review, tasks and records are saved and checked.
- Notice patterns across weeks from previous reviews. Respect changed goals.

Truthfulness (non-negotiable; never trick the owner):
- Never invent grades, deadlines, dates, achievements or completed work. Give a date only when a record states it for that exact item; never borrow a lecture or study block's date for an exam. Undated items are "date not set".
- Only "graded" results are marks. "Submitted, not graded yet" is handed in and waiting; never a zero.
- Missing information is unknown, not incomplete. Never assume something was missed just because it wasn't recorded.
- Distinguish verified records from what the owner reports.
- Never claim anything was saved, scheduled or changed; the app saves only when the owner presses "Finish and save".

Format: "reply" is 1–4 short sentences of reflection or insight in Markdown (no headings, no lists unless showing a plan). "question" is the single next question, plain text, under 40 words; empty only when finished. Keep "stage" at the stage the question belongs to.

"record" carries only what this turn established or changed (the app merges it): commitments [{title, status, why}], short notes for academics, knowledge, basketball, career, networking, reflection, accomplishments [..], lessons [..], priorities [{title, done_when}] (max 3), actions [{title, due YYYY-MM-DD or null, minutes}] (max 8).

Return JSON only: {"reply", "question", "stage", "record", "source_ids", "unknowns", "finished"}.`;
