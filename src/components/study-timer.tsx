"use client";
import { useEffect, useMemo, useState } from "react";
import { Timer, Pause, Play, Square } from "lucide-react";
import { usePreference } from "./use-preference";
import { calendarRequest } from "./use-calendar";
import { Modal } from "./dialog";
import { Button } from "./ui/button";
import { matchStudy } from "@/lib/study-match";
import { clearTimerNotice, showTimerNotice } from "@/lib/timer-notice";

type TimerState = {
  started_at: string;
  paused_at: string | null;
  paused_ms: number;
} | null;
type Course = { id: string; code: string; title: string | null };
type Topic = {
  id: string;
  course_id: string;
  title: string;
  mastery?: string;
  suggestion_state?: string;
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
  const [logging, setLogging] = useState<{ end: string; ms: number } | null>(
    null,
  );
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
          setLogging({ end, ms: elapsed(timer, Date.parse(end)) });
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
  onDone,
}: {
  started_at: string;
  ended_at: string;
  minutes: number;
  onDone: () => void;
}) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [notes, setNotes] = useState("");
  const [minutes, setMinutes] = useState(measured);
  const [picked, setPicked] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  /** Topics you rated this session: topic id → how well you know it now. */
  const [rated, setRated] = useState<Record<string, Mastery>>({});
  useEffect(() => {
    let live = true;
    void calendarRequest<{
      courses: Course[];
      study_topics: Topic[];
    }>("/api/v1/academics")
      .then((d) => {
        if (!live) return;
        setCourses(
          d.courses.filter((c) => !String(c.code).startsWith("[TEST]")),
        );
        setTopics(d.study_topics);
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
  const course = picked ?? guess.course_id;
  const topic = course && course === guess.course_id ? guess.topic_id : null;
  const courseTopics = topics.filter(
    (t) => t.course_id === course && t.suggestion_state !== "dismissed",
  );
  const courseName = (id: string | null) =>
    courses.find((c) => c.id === id)?.code ?? "";
  return (
    <Modal
      open
      onOpenChange={(o) => !o && onDone()}
      title={`${minutes} minutes studied`}
      description="Say what you covered; Life OS picks the course from your words."
    >
      <form
        className="study-log"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!course) return setError("Pick the course this was for.");
          setBusy(true);
          setError("");
          try {
            const ratedIds = Object.keys(rated).filter((id) =>
              courseTopics.some((t) => t.id === id),
            );
            await calendarRequest("/api/v1/study_sessions", {
              method: "POST",
              body: JSON.stringify({
                course_id: course,
                topic_id: topic ?? ratedIds[0] ?? null,
                task_id: null,
                start_at: started_at,
                end_at: ended_at,
                actual_minutes: minutes,
                notes: notes.trim(),
              }),
            });
            if (ratedIds.length)
              await calendarRequest("/api/v1/academics/topic-mastery", {
                method: "POST",
                body: JSON.stringify({
                  topics: ratedIds.map((id) => ({
                    topic_id: id,
                    mastery: rated[id],
                  })),
                }),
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
            rows={4}
            maxLength={2000}
            placeholder="e.g. ECON 115 practice midterm, money multiplier and reserve questions"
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
            {courses.map((c) => (
              <label key={c.id} className="study-chip">
                <input
                  type="radio"
                  name="study-course"
                  value={c.id}
                  checked={course === c.id}
                  onChange={() => setPicked(c.id)}
                />
                <span>{c.code}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {courseTopics.length > 0 && (
          <fieldset className="study-log-topics">
            <legend>
              Topics you studied{" "}
              <span className="small muted">
                · rate the ones you covered; “Got it” takes it off your review
                list
              </span>
            </legend>
            <ul>
              {courseTopics
                .toSorted(
                  (a, b) =>
                    Number(b.id === topic) - Number(a.id === topic) ||
                    Number(a.mastery === "mastered") -
                      Number(b.mastery === "mastered"),
                )
                .map((t) => {
                  const now = rated[t.id];
                  return (
                    <li key={t.id}>
                      <span className="study-topic-title">
                        {t.title}
                        {!now && t.mastery === "mastered" && (
                          <span className="small muted"> · mastered</span>
                        )}
                        {!now && t.mastery === "needs_review" && (
                          <span className="small muted"> · to review</span>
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
                            aria-checked={now === value}
                            className={now === value ? "on" : ""}
                            onClick={() =>
                              setRated((r) => {
                                const next = { ...r };
                                if (next[t.id] === value) delete next[t.id];
                                else next[t.id] = value;
                                return next;
                              })
                            }
                          >
                            {text}
                          </button>
                        ))}
                      </span>
                    </li>
                  );
                })}
            </ul>
          </fieldset>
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
          <Button type="submit" disabled={busy || !course}>
            {busy ? "Saving…" : `Log to ${courseName(course) || "course"}`}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
