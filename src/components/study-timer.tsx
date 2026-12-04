"use client";
import { useEffect, useMemo, useState } from "react";
import { Timer, Pause, Play, Square } from "lucide-react";
import { usePreference } from "./use-preference";
import { calendarRequest } from "./use-calendar";
import { Modal } from "./dialog";
import { Button } from "./ui/button";
import { matchStudy } from "@/lib/study-match";
import {
  activeExam,
  courseExams,
  duplicateOf,
  examLabel,
  rankTopics,
  topicExam,
  topicModule,
  type ContextAssessment,
  type CourseExam,
} from "@/lib/study-context";

import { clearTimerNotice, showTimerNotice } from "@/lib/timer-notice";

/** "exam 2", "midterm 3", "mt 1" written in the notes. */
const EXAM_IN_NOTES =
  /\b(?:exam|midterm|mid-term|mid|mt|test)\s*#?\s*(\d{1,2})\b/i;

type TimerState = {
  started_at: string;
  paused_at: string | null;
  paused_ms: number;
  /** Started from a task ("Start focus"): the time can go to the task. */
  task_id?: string | null;
  task_title?: string | null;
} | null;

/** Start the one timer for a task, from anywhere (Today's "Start focus"). */
export function startTimerFor(task: { id: string; title: string }) {
  window.dispatchEvent(
    new CustomEvent("lifeos:start-timer", {
      detail: { task_id: task.id, task_title: task.title },
    }),
  );
}
type Course = { id: string; code: string; title: string | null };
type Topic = {
  id: string;
  course_id: string;
  title: string;
  notes?: string | null;
  mastery?: string;
  suggestion_state?: string;
  assessment_id?: string | null;
};
type Mastery = "unstudied" | "practicing" | "needs_review" | "mastered";
const LEVELS: [Mastery, string][] = [
  ["needs_review", "Still shaky"],
  ["practicing", "Getting there"],
  ["mastered", "Got it"],
];

const elapsed = (t: NonNullable<TimerState>, now: number) =>
  Math.max(
    0,
    (t.paused_at ? Date.parse(t.paused_at) : now) -
      Date.parse(t.started_at) -
      t.paused_ms,
  );
const clock = (ms: number) => {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60),
    sec = s % 60;
  return `${h ? `${h}:` : ""}${String(m).padStart(h ? 2 : 1, "0")}:${String(sec).padStart(2, "0")}`;
};

/**
 * A study stopwatch in the top bar, like a focus app: start it, pause it,
 * stop it, then say what you studied. The course (and topic) is picked from
 * your words; change it if it's wrong. The running timer is saved to your
 * account, so it follows you between devices.
 */
export function StudyTimer() {
  const [timer, setTimer] = usePreference<TimerState>("study_timer", null);
  const [now, setNow] = useState(() => Date.now());
  const [logging, setLogging] = useState<{
    end: string;
    ms: number;
    task: { id: string; title: string } | null;
  } | null>(null);
  useEffect(() => {
    const start = (e: Event) => {
      const d = (e as CustomEvent<{ task_id: string; task_title: string }>)
        .detail;
      if (timer) return;
      setTimer({
        started_at: new Date().toISOString(),
        paused_at: null,
        paused_ms: 0,
        task_id: d.task_id,
        task_title: d.task_title,
      });
    };
    window.addEventListener("lifeos:start-timer", start);
    return () => window.removeEventListener("lifeos:start-timer", start);
  }, [timer, setTimer]);
  useEffect(() => {
    if (!timer || timer.paused_at) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [timer]);
  const ms = timer ? elapsed(timer, now) : 0;
  // A quiet "studying now" notification on this device while it runs.
  const noticeKey = timer
    ? `${timer.started_at}|${timer.paused_at ?? ""}|${timer.paused_ms}`
    : "";
  useEffect(() => {
    if (timer) void showTimerNotice(timer);
    else void clearTimerNotice();
    // Only when the timer's state changes, not every second.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noticeKey]);

  if (!timer)
    return (
      <>
        <button
          type="button"
          className="study-timer-start"
          aria-label="Study"
          onClick={() =>
            setTimer({
              started_at: new Date().toISOString(),
              paused_at: null,
              paused_ms: 0,
            })
          }
          data-tour="study-timer"
        >
          <Timer size={15} aria-hidden />
          <span className="study-timer-label">Study</span>
        </button>
        {logging && (
          <LogStudy
            started_at={new Date(
              Date.parse(logging.end) - logging.ms,
            ).toISOString()}
            ended_at={logging.end}
            minutes={Math.max(1, Math.round(logging.ms / 60000))}
            task={logging.task}
            onDone={() => setLogging(null)}
          />
        )}
      </>
    );
  return (
    <div
      className={`study-timer ${timer.paused_at ? "paused" : "running"}`}
      role="group"
      aria-label="Study timer"
      data-tour="study-timer"
    >
      <span className="study-timer-dot" aria-hidden />
      <span className="study-timer-time" aria-live="off">
        {clock(ms)}
      </span>
      {timer.task_title && (
        <span className="study-timer-task" title={timer.task_title}>
          {timer.task_title}
        </span>
      )}
      {timer.paused_at ? (
        <button
          type="button"
          aria-label="Resume study timer"
          onClick={() => {
            const t = Date.now();
            setNow(t);
            setTimer({
              ...timer,
              paused_ms: timer.paused_ms + (t - Date.parse(timer.paused_at!)),
              paused_at: null,
            });
          }}
        >
          <Play size={14} />
        </button>
      ) : (
        <button
          type="button"
          aria-label="Pause study timer"
          onClick={() =>
            setTimer({ ...timer, paused_at: new Date().toISOString() })
          }
        >
          <Pause size={14} />
        </button>
      )}
      <button
        type="button"
        aria-label="Stop and log study time"
        onClick={() => {
          const end = new Date().toISOString();
          setLogging({
            end,
            ms: elapsed(timer, Date.parse(end)),
            task: timer.task_id
              ? { id: timer.task_id, title: timer.task_title ?? "Task" }
              : null,
          });
          setTimer(null);
        }}
      >
        <Square size={13} />
      </button>
    </div>
  );
}

function LogStudy({
  started_at,
  ended_at,
  minutes: measured,
  task = null,
  onDone,
}: {
  started_at: string;
  ended_at: string;
  minutes: number;
  /** The task the timer was started for, if any. */
  task?: { id: string; title: string } | null;
  onDone: () => void;
}) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [assessments, setAssessments] = useState<ContextAssessment[]>([]);
  const [lastStudied, setLastStudied] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState(task?.title ?? "");
  const [minutes, setMinutes] = useState(measured);
  /** A course id, "" for "not for a course" (task time), null = guess. */
  const [picked, setPicked] = useState<string | null>(null);
  const [taskDone, setTaskDone] = useState(false);
  /** The exam you said you're studying for; undefined = let Life OS work it out. */
  const [examPick, setExamPick] = useState<string | null | undefined>(
    undefined,
  );
  const [query, setQuery] = useState("");
  /** Topics covered this session, in the order you added them. */
  const [chosen, setChosen] = useState<string[]>([]);
  const [touched, setTouched] = useState(false);
  const [showEarlier, setShowEarlier] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  /** Topics you rated this session: topic id → how well you know it now. */
  const [rated, setRated] = useState<Record<string, Mastery>>({});
  const now = useMemo(() => Date.parse(ended_at), [ended_at]);
  useEffect(() => {
    let live = true;
    void calendarRequest<{
      courses: Course[];
      study_topics: Topic[];
      assessments: (ContextAssessment & { earned_score?: unknown })[];
      study_sessions: {
        topic_id: string | null;
        topic_ids?: string[] | null;
        start_at: string | null;
        created_at?: string;
      }[];
    }>("/api/v1/academics")
      .then((d) => {
        if (!live) return;
        setCourses(
          d.courses.filter((c) => !String(c.code).startsWith("[TEST]")),
        );
        setTopics(d.study_topics);
        setAssessments(
          d.assessments.map((a) => ({
            ...a,
            graded: a.earned_score !== null && a.earned_score !== undefined,
          })),
        );
        const last: Record<string, number> = {};
        for (const s of d.study_sessions) {
          const when = Date.parse(s.start_at ?? s.created_at ?? "");
          if (!when) continue;
          for (const id of [s.topic_id, ...(s.topic_ids ?? [])])
            if (id && (last[id] ?? 0) < when) last[id] = when;
        }
        setLastStudied(last);
      })
      .catch(() => live && setError("Courses couldn't load. Try again."));
    return () => {
      live = false;
    };
  }, []);
  const guess = useMemo(
    () => matchStudy(notes, courses, topics),
    [notes, courses, topics],
  );
  // With a task and no course named, the time goes to the task.
  const course =
    picked === ""
      ? null
      : (picked ?? (task && !guess.sure ? null : guess.course_id));
  const toTask = !!task && !course;
  const exams = useMemo(
    () => (course ? courseExams(course, assessments, now) : []),
    [course, assessments, now],
  );
  // "Exam 2 practice" in your notes beats the calendar; the calendar's next
  // unwritten exam beats nothing. You can always pick another.
  const saidExam = useMemo(() => {
    const n = Number(notes.match(EXAM_IN_NOTES)?.[1] ?? NaN);
    if (n) return exams.find((e) => e.number === n) ?? null;
    if (/\bfinals?\b/i.test(notes)) return exams.find((e) => e.final) ?? null;
    return null;
  }, [notes, exams]);
  const active = activeExam(exams, now);
  const examKey =
    examPick !== undefined ? examPick : (saidExam?.key ?? active?.key ?? null);
  const exam = exams.find((e) => e.key === examKey) ?? null;
  const examWhy =
    examPick !== undefined
      ? ""
      : saidExam
        ? "from your notes"
        : active
          ? "your next exam"
          : "";
  const ranked = useMemo(
    () =>
      course
        ? rankTopics({
            topics,
            courseId: course,
            exams,
            examKey,
            query,
            lastStudied,
            now,
          })
        : [],
    [topics, course, exams, examKey, query, lastStudied, now],
  );
  // What your notes describe, as a suggestion you can remove.
  const fromNotes = useMemo(() => {
    if (!course || !notes.trim()) return [];
    return rankTopics({
      topics,
      courseId: course,
      exams,
      examKey,
      query: notes,
      lastStudied,
      now,
    })
      .filter((r) => r.group !== "other_exam" && r.match >= 0.5)
      .slice(0, 2)
      .map((r) => r.topic.id);
  }, [topics, course, exams, examKey, notes, lastStudied, now]);
  const selected = touched ? chosen : [...new Set([...chosen, ...fromNotes])];
  const results = ranked
    .filter((r) => !selected.includes(r.topic.id))
    .filter((r) => query.trim() || showEarlier || r.group !== "other_exam")
    .slice(0, query.trim() ? 8 : 6);
  const hiddenEarlier = ranked.filter(
    (r) => r.group === "other_exam" && !selected.includes(r.topic.id),
  ).length;
  const duplicate =
    course && query.trim().length > 2
      ? duplicateOf(query, topics, course)
      : null;
  const examName = (e: CourseExam | null) =>
    e ? (e.final ? "Final" : e.number ? `Exam ${e.number}` : e.title) : null;
  const topicById = new Map(topics.map((t) => [t.id, t]));
  const metaOf = (t: Topic) => {
    const e = topicExam(t, exams);
    const unit = topicModule(t);
    return [
      examName(e) ?? "no exam set",
      unit && !/\b(exam|mid|midterm|mt)\s*\d/i.test(unit) ? unit : null,
      t.mastery === "needs_review"
        ? "to review"
        : t.mastery === "mastered"
          ? "mastered"
          : null,
      t.suggestion_state === "suggested" ? "from your files" : null,
    ]
      .filter(Boolean)
      .join(" · ");
  };
  const add = (id: string) => {
    setTouched(true);
    setChosen([...new Set([...selected, id])]);
    setQuery("");
  };
  const remove = (id: string) => {
    setTouched(true);
    setChosen(selected.filter((x) => x !== id));
    setRated((r) => {
      const next = { ...r };
      delete next[id];
      return next;
    });
  };
  async function createTopic(title: string) {
    if (!course) return;
    setBusy(true);
    setError("");
    try {
      const r = await calendarRequest<{ data: Topic }>("/api/v1/study_topics", {
        method: "POST",
        body: JSON.stringify({
          course_id: course,
          title: title.trim().slice(0, 300),
          mastery: "practicing",
          notes: "",
          suggestion_state: "active",
          assessment_id: exam?.id ?? null,
        }),
      });
      setTopics((t) => [...t, r.data]);
      add(r.data.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't add the topic.");
    } finally {
      setBusy(false);
    }
  }
  function courseName(id: string | null) {
    return courses.find((c) => c.id === id)?.code ?? "";
  }
  return (
    <Modal
      open
      onOpenChange={(o) => !o && onDone()}
      title={`${minutes} minute${minutes === 1 ? "" : "s"} ${task ? "worked" : "studied"}`}
      description={
        task
          ? "Logged to the task, or to a course's study log if it was study."
          : "Say what you covered; Life OS picks the course and the exam, and you can change either."
      }
    >
      <form
        className="study-log"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!course && !task)
            return setError("Pick the course this was for.");
          setBusy(true);
          setError("");
          if (toTask && task) {
            try {
              // The same record a finished work session makes on the task.
              const started = await calendarRequest<{
                session: { id: string; version: number };
              }>("/api/v1/focus", {
                method: "POST",
                body: JSON.stringify({
                  action: "start",
                  task_id: task.id,
                  request_id: crypto.randomUUID(),
                }),
              });
              await calendarRequest("/api/v1/focus", {
                method: "POST",
                body: JSON.stringify({
                  action: "finish",
                  session_id: started.session.id,
                  version: started.session.version,
                  request_id: crypto.randomUUID(),
                  actual_minutes: Math.min(1440, minutes),
                  finish_task: taskDone,
                  notes: notes.trim().slice(0, 2000),
                }),
              });
              window.dispatchEvent(new Event("lifeos:changed"));
              onDone();
            } catch (err) {
              setError(err instanceof Error ? err.message : "Couldn't save.");
            } finally {
              setBusy(false);
            }
            return;
          }
          if (!course) return;
          try {
            const ids = selected.filter(
              (id) => topicById.get(id)?.course_id === course,
            );
            await calendarRequest("/api/v1/study_sessions", {
              method: "POST",
              body: JSON.stringify({
                course_id: course,
                topic_id: ids[0] ?? null,
                topic_ids: ids,
                assessment_id: exam?.id ?? null,
                task_id: task?.id ?? null,
                start_at: started_at,
                end_at: ended_at,
                actual_minutes: minutes,
                notes: notes.trim(),
              }),
            });
            // Rated topics get their new level; a topic suggested from your
            // files that you actually studied becomes one of your topics.
            const changes = ids
              .map((id) => ({
                topic_id: id,
                ...(rated[id] ? { mastery: rated[id] } : {}),
                ...(topicById.get(id)?.suggestion_state === "suggested"
                  ? { activate: true }
                  : {}),
              }))
              .filter((c) => "mastery" in c || "activate" in c);
            if (changes.length)
              await calendarRequest("/api/v1/academics/topic-mastery", {
                method: "POST",
                body: JSON.stringify({ topics: changes }),
              });
            window.dispatchEvent(new Event("lifeos:changed"));
            onDone();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Couldn't save.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          What did you study?
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.currentTarget.value)}
            rows={3}
            maxLength={2000}
            placeholder="e.g. ECON 115 Exam 3: aggregate demand and fiscal multiplier questions"
            autoFocus
          />
        </label>
        <fieldset className="study-log-courses">
          <legend>
            Course
            {!picked && guess.course_id && (
              <span className="small muted">
                {" "}
                · picked from “{guess.because.join("”, “")}”
                {guess.sure ? "" : " (check it)"}
              </span>
            )}
          </legend>
          <div>
            {task && (
              <label className="study-chip">
                <input
                  type="radio"
                  name="study-course"
                  value=""
                  checked={!course}
                  onChange={() => setPicked("")}
                />
                <span>Not a course · task only</span>
              </label>
            )}
            {courses.map((c) => (
              <label key={c.id} className="study-chip">
                <input
                  type="radio"
                  name="study-course"
                  value={c.id}
                  checked={course === c.id}
                  onChange={() => {
                    setPicked(c.id);
                    setExamPick(undefined);
                    setChosen([]);
                    setTouched(false);
                    setRated({});
                  }}
                />
                <span>{c.code}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {course && exams.length > 0 && (
          <fieldset className="study-log-courses">
            <legend>
              Studying for
              {examWhy && <span className="small muted"> · {examWhy}</span>}
            </legend>
            <div>
              {exams.map((e) => (
                <label key={e.key} className="study-chip">
                  <input
                    type="radio"
                    name="study-exam"
                    checked={examKey === e.key}
                    onChange={() => setExamPick(e.key)}
                  />
                  <span>{examLabel(e, now)}</span>
                </label>
              ))}
              <label className="study-chip">
                <input
                  type="radio"
                  name="study-exam"
                  checked={examKey === null}
                  onChange={() => setExamPick(null)}
                />
                <span>Not for an exam</span>
              </label>
            </div>
          </fieldset>
        )}
        {course && (
          <fieldset className="study-log-topics">
            <legend>
              Topics you covered{" "}
              <span className="small muted">
                · rate each; “Got it” takes it off your review list
              </span>
            </legend>
            {selected.length > 0 && (
              <ul>
                {selected.map((id) => {
                  const t = topicById.get(id);
                  if (!t) return null;
                  const level = rated[id];
                  return (
                    <li key={id}>
                      <span className="study-topic-title">
                        {t.title}
                        <span className="small muted"> · {metaOf(t)}</span>
                        {!touched && fromNotes.includes(id) && (
                          <span className="small muted">
                            {" "}
                            · from your notes
                          </span>
                        )}
                      </span>
                      <span
                        className="study-levels"
                        role="radiogroup"
                        aria-label={`How well you know ${t.title}`}
                      >
                        {LEVELS.map(([value, text]) => (
                          <button
                            type="button"
                            key={value}
                            role="radio"
                            aria-checked={level === value}
                            className={level === value ? "on" : ""}
                            onClick={() => {
                              setTouched(true);
                              setChosen(selected);
                              setRated((r) => {
                                const next = { ...r };
                                if (next[id] === value) delete next[id];
                                else next[id] = value;
                                return next;
                              });
                            }}
                          >
                            {text}
                          </button>
                        ))}
                        <button
                          type="button"
                          className="study-topic-remove"
                          aria-label={`Remove ${t.title}`}
                          onClick={() => remove(id)}
                        >
                          ×
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
            <div className="study-topic-search">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.currentTarget.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (results[0]) add(results[0].topic.id);
                  }
                }}
                placeholder={`Search ${courseName(course)} topics${exam ? ` (${examName(exam)} first)` : ""}`}
                aria-label="Search topics"
                maxLength={300}
              />
              <ul className="study-topic-results" aria-label="Matching topics">
                {results.map((r) => (
                  <li key={r.topic.id}>
                    <button type="button" onClick={() => add(r.topic.id)}>
                      <span>{r.topic.title}</span>
                      <span
                        className={`small ${r.group === "other_exam" ? "study-topic-old" : "muted"}`}
                      >
                        {metaOf(r.topic)}
                      </span>
                    </button>
                  </li>
                ))}
                {query.trim().length > 2 &&
                  (duplicate ? (
                    !selected.includes(duplicate.id) &&
                    !results.some((r) => r.topic.id === duplicate.id) && (
                      <li>
                        <button type="button" onClick={() => add(duplicate.id)}>
                          <span>
                            Already a topic: <b>{duplicate.title}</b>
                          </span>
                          <span className="small muted">
                            {metaOf(duplicate)}
                          </span>
                        </button>
                      </li>
                    )
                  ) : (
                    <li>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void createTopic(query)}
                      >
                        <span>
                          Add “{query.trim()}” as a new topic
                          {exam ? ` for ${examName(exam)}` : ""}
                        </span>
                      </button>
                    </li>
                  ))}
                {!query.trim() && !results.length && (
                  <li className="small muted">
                    {selected.length
                      ? "Type to find another topic, or add a new one."
                      : `No ${examName(exam) ?? ""} topics yet. Type one to add it.`}
                  </li>
                )}
              </ul>
              {!query.trim() && hiddenEarlier > 0 && (
                <button
                  type="button"
                  className="td-link"
                  onClick={() => setShowEarlier((v) => !v)}
                >
                  {showEarlier
                    ? "Hide earlier exams' topics"
                    : `Show ${hiddenEarlier} topic${hiddenEarlier === 1 ? "" : "s"} from other exams`}
                </button>
              )}
            </div>
          </fieldset>
        )}
        {toTask && (
          <label className="inline-check">
            <input
              type="checkbox"
              checked={taskDone}
              onChange={(e) => setTaskDone(e.currentTarget.checked)}
            />
            Mark “{task!.title}” done
          </label>
        )}
        <label className="study-log-minutes">
          Minutes
          <input
            type="number"
            min={1}
            max={1440}
            value={minutes}
            onChange={(e) =>
              setMinutes(Math.max(1, Number(e.currentTarget.value) || 1))
            }
          />
        </label>
        {error && (
          <p role="alert" className="error-message">
            {error}
          </p>
        )}
        <div className="study-log-actions">
          <Button type="button" variant="ghost" onClick={onDone}>
            Discard
          </Button>
          <Button type="submit" disabled={busy || (!course && !task)}>
            {busy
              ? "Saving…"
              : toTask
                ? "Log to task"
                : `Log to ${courseName(course) || "course"}${exam ? ` · ${examName(exam)}` : ""}`}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
