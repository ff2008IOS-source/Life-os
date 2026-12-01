"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUp, Check } from "lucide-react";
import { useWorkspace } from "./workspace-provider";
import { calendarRequest } from "./use-calendar";
import { Markdown } from "./markdown";
import { friendlyDate } from "@/lib/dates";
import type { Review } from "@/lib/schemas";
import {
  STAGES,
  STATUS_LABEL,
  type DebriefRecord,
} from "@/lib/assistant/debrief";

type Turn = {
  id: string;
  question: string;
  status: string;
  error?: string | null;
  response?: {
    answer?: string;
    question?: string;
    stage?: number;
    finished?: boolean;
  } | null;
};
type Debrief = {
  stage?: number;
  finished?: boolean;
  record?: DebriefRecord;
  saved?: { at: string; tasks: { id: string; title: string }[] };
};

const QUICK: Record<number, string[]> = {
  1: ["Done", "Partly done", "Missed it — here's why", "Not sure"],
  8: ["Sounds right", "Too much — trim it", "Swap the order"],
  9: ["That's everything"],
};

/**
 * The weekly debrief: a sit-down conversation with Gemini, one question at a
 * time, with the week's record building alongside. Saved when you press
 * "Finish and save", and only reported saved once it's confirmed.
 */
export function WeeklyDebrief({ review }: { review: Review }) {
  const { refresh } = useWorkspace();
  const [turns, setTurns] = useState<Turn[] | null>(null);
  const [conversation, setConversation] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [approve, setApprove] = useState<number[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<Debrief["saved"] | null>(null);
  const intent = useRef<{ id: string; text: string } | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const debrief =
    ((review.details ?? {}) as { debrief?: Debrief }).debrief ?? {};
  const record = debrief.record ?? {};
  const stage = Math.min(9, Math.max(1, debrief.stage ?? 1));

  const load = useCallback(async () => {
    const c = await calendarRequest<{ conversations?: { id: string }[] }>(
      `/api/v1/assistant?review=${review.id}`,
    );
    const id = c.conversations?.[0]?.id ?? null;
    setConversation(id);
    if (!id) return setTurns([]);
    const h = await calendarRequest<{ exchanges?: Turn[] }>(
      `/api/v1/assistant?conversation=${id}`,
    );
    setTurns(h.exchanges ?? []);
  }, [review.id]);
  useEffect(() => {
    const id = setTimeout(() => {
      load().catch(() => setTurns([]));
    }, 0);
    return () => clearTimeout(id);
  }, [load]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [turns, sending]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || sending) return;
    if (!intent.current || intent.current.text !== question)
      intent.current = { id: crypto.randomUUID(), text: question };
    setSending(question);
    setError("");
    try {
      const r = await fetch("/api/v1/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(100_000),
        body: JSON.stringify({
          review_id: review.id,
          request_id: intent.current.id,
          conversation_id: conversation,
          course_canvas_id: null,
          question,
        }),
      });
      const body = await r.json();
      if (!r.ok)
        throw new Error(body.error?.message ?? "Gemini didn't answer.");
      intent.current = null;
      setDraft((d) => (d.trim() === question ? "" : d));
      await Promise.all([load(), refresh()]);
    } catch (e) {
      setError(
        e instanceof Error && ["TimeoutError", "AbortError"].includes(e.name)
          ? "That took too long. Your answer is still in the box; try again."
          : e instanceof Error
            ? e.message
            : "Gemini didn't answer.",
      );
    } finally {
      setSending(null);
    }
  }

  const actions = record.actions ?? [];
  const chosen = approve ?? actions.map((_, i) => i);
  const last = turns?.filter((t) => t.status === "completed").at(-1);
  const finished = !!debrief.finished || !!last?.response?.finished;
  const savedInfo = saved ?? debrief.saved ?? null;

  return (
    <section className="debrief" aria-label="Weekly debrief">
      <header className="debrief-head">
        <div>
          <span className="debrief-eyebrow">NBA Career Weekly Debrief</span>
          <h2>
            Week of {friendlyDate(review.period_start)} –{" "}
            {friendlyDate(review.period_end)}
          </h2>
          <p className="small muted">
            Sundays at 7:00 PM · about 30 minutes · one question at a time
          </p>
        </div>
        <ol className="debrief-rail" aria-label="Stages">
          {STAGES.map((s) => (
            <li
              key={s.n}
              className={
                s.n < stage || finished ? "done" : s.n === stage ? "now" : ""
              }
              aria-current={s.n === stage && !finished ? "step" : undefined}
            >
              <span className="debrief-rail-dot">
                {s.n < stage || finished ? <Check size={11} /> : s.n}
              </span>
              <span className="debrief-rail-label">{s.title}</span>
            </li>
          ))}
        </ol>
      </header>

      <div className="debrief-body">
        <div className="debrief-talk">
          {turns === null && <p className="muted">Loading your debrief…</p>}
          {turns?.length === 0 && !sending && (
            <div className="debrief-welcome">
              <p>
                Gemini has read your week: tasks, grades, deadlines, calendar,
                study time, career and networking records, and last week&rsquo;s
                commitments. It starts with what you said you&rsquo;d do.
              </p>
              <button
                type="button"
                className="debrief-begin"
                onClick={() => void send("Let's start my weekly debrief.")}
              >
                Begin the debrief
              </button>
            </div>
          )}
          <ol className="debrief-turns">
            {(turns ?? []).map((t, i) => (
              <li key={t.id}>
                {i > 0 || t.question !== "Let's start my weekly debrief." ? (
                  <p className="debrief-me">{t.question}</p>
                ) : null}
                {t.status === "completed" && t.response ? (
                  <div className="debrief-ai">
                    {t.response.answer &&
                      t.response.answer !== t.response.question && (
                        <Markdown text={t.response.answer} />
                      )}
                    {t.response.question && (
                      <p className={`debrief-q ${t === last ? "current" : ""}`}>
                        {t.response.question}
                      </p>
                    )}
                  </div>
                ) : t.status === "failed" ? (
                  <p className="debrief-failed">
                    {t.error ?? "No answer was saved for this message."}
                  </p>
                ) : null}
              </li>
            ))}
            {sending && (
              <li>
                <p className="debrief-me">{sending}</p>
                <p className="debrief-thinking" role="status">
                  <i />
                  <i />
                  <i />
                  <span className="sr-only">Gemini is thinking</span>
                </p>
              </li>
            )}
          </ol>
          <div ref={end} />
          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}
          {!!turns?.length && !savedInfo && (
            <form
              className="debrief-compose"
              onSubmit={(e) => {
                e.preventDefault();
                void send(draft);
              }}
            >
              {(QUICK[stage] ?? []).length > 0 && (
                <div className="debrief-quick">
                  {QUICK[stage].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setDraft(q)}
                      disabled={!!sending}
                    >
                      {q}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      void send("Skip this stage; nothing to add this week.")
                    }
                    disabled={!!sending}
                  >
                    Skip this stage
                  </button>
                </div>
              )}
              <div className="debrief-input">
                <textarea
                  aria-label="Your answer"
                  value={draft}
                  maxLength={1500}
                  rows={2}
                  placeholder="Answer in your own words…"
                  onChange={(e) => setDraft(e.currentTarget.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void send(draft);
                    }
                  }}
                />
                <button
                  type="submit"
                  aria-label="Send answer"
                  disabled={!!sending || !draft.trim()}
                >
                  <ArrowUp size={18} />
                </button>
              </div>
            </form>
          )}
        </div>

        <aside className="debrief-record" aria-label="This week's record">
          <h3>This week&rsquo;s record</h3>
          {!record.commitments?.length &&
            !record.priorities?.length &&
            !actions.length && (
              <p className="small muted">
                Fills in as you talk: commitments and their status, lessons,
                your three priorities and the actions to schedule.
              </p>
            )}
          {!!record.commitments?.length && (
            <div className="debrief-block">
              <h4>Last week&rsquo;s commitments</h4>
              <ul className="debrief-commitments">
                {record.commitments.map((c) => (
                  <li key={c.title}>
                    <span className={`debrief-status s-${c.status}`}>
                      {STATUS_LABEL[c.status]}
                    </span>
                    <span>
                      {c.title}
                      {c.why && <small> · {c.why}</small>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {(
            [
              ["academics", "Academics"],
              ["knowledge", "Knowledge & skills"],
              ["basketball", "Basketball"],
              ["career", "Career"],
              ["networking", "Networking"],
              ["reflection", "Reflection"],
            ] as const
          ).map(([k, label]) =>
            record[k] ? (
              <div className="debrief-note" key={k}>
                <h4>{label}</h4>
                <p>{record[k]}</p>
              </div>
            ) : null,
          )}
          {!!record.lessons?.length && (
            <div className="debrief-block">
              <h4>Lessons</h4>
              <ul className="debrief-lessons">
                {record.lessons.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
          )}
          {!!record.priorities?.length && (
            <div className="debrief-block">
              <h4>Three priorities</h4>
              <ol className="debrief-priorities">
                {record.priorities.map((p) => (
                  <li key={p.title}>
                    <strong>{p.title}</strong>
                    {p.done_when && <span>Done when {p.done_when}</span>}
                  </li>
                ))}
              </ol>
            </div>
          )}
          {!!actions.length && (
            <div className="debrief-block">
              <h4>Actions to add</h4>
              <ul className="debrief-actions">
                {actions.map((a, i) => (
                  <li key={a.title}>
                    <label>
                      <input
                        type="checkbox"
                        checked={chosen.includes(i)}
                        disabled={!!savedInfo}
                        onChange={(e) =>
                          setApprove(
                            e.currentTarget.checked
                              ? [...chosen, i]
                              : chosen.filter((x) => x !== i),
                          )
                        }
                      />
                      <span>
                        {a.title}
                        <small>
                          {[
                            a.due ? friendlyDate(a.due) : "no date",
                            a.minutes ? `${a.minutes} min` : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </small>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
              <p className="small muted">
                Ticked actions become tasks; ones with a time estimate are
                scheduled by your planner around your calendar.
              </p>
            </div>
          )}
          {savedInfo ? (
            <div className="debrief-saved" role="status">
              <strong>
                <Check size={15} /> Review saved and checked
              </strong>
              <span>
                {savedInfo.tasks.length
                  ? `${savedInfo.tasks.length} task${savedInfo.tasks.length === 1 ? "" : "s"} created`
                  : "No tasks created"}
              </span>
              <Link href="/planner" className="text-link">
                See next week
              </Link>
            </div>
          ) : (
            <button
              type="button"
              className={`debrief-finish ${finished ? "ready" : ""}`}
              disabled={
                saving ||
                (!record.commitments?.length &&
                  !record.priorities?.length &&
                  !actions.length)
              }
              onClick={async () => {
                setSaving(true);
                setError("");
                try {
                  const r = await calendarRequest<{
                    tasks: { id: string; title: string }[];
                  }>("/api/v1/reviews/debrief", {
                    method: "POST",
                    body: JSON.stringify({
                      review_id: review.id,
                      approve: chosen,
                    }),
                  });
                  setSaved({ at: new Date().toISOString(), tasks: r.tasks });
                  await refresh();
                } catch (e) {
                  setError(
                    e instanceof Error ? e.message : "The review wasn't saved.",
                  );
                } finally {
                  setSaving(false);
                }
              }}
            >
              {saving ? "Saving and checking…" : "Finish and save"}
            </button>
          )}
        </aside>
      </div>
    </section>
  );
}
