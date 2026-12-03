"use client";
import { useRef, useState } from "react";
import { ExternalLink, Search, Send, Sparkles } from "lucide-react";
import { Modal } from "./dialog";
import { Button } from "./ui/button";
import { calendarRequest } from "./use-calendar";
import type {
  ChatReply,
  ResearchReply,
  WebSource,
} from "@/lib/assistant/people-prep";

type Person = {
  id: string;
  version: number;
  name: string;
  organization: string | null;
  role: string | null;
  how_met: string | null;
  relationship_notes: string;
  next_follow_up_date: string | null;
  birthday?: string | null;
  photo?: string | null;
};
type Research = {
  research: ResearchReply;
  sources: WebSource[];
  queries: string[];
  linkedin_search: string;
};
type Turn = { role: "user" | "model"; text: string };

const IDENTITY: Record<ResearchReply["identity"], string> = {
  confident: "Matched with confidence",
  likely: "Probably the right person",
  unclear: "Not sure this is the right person",
  not_found: "Nothing found",
};

/**
 * Getting ready to meet someone (or remembering someone you just met):
 * Gemini searches the public web for them, with sources, then talks it
 * through with you and fills in their card. Nothing is saved until you
 * press Save.
 */
export function PeoplePrep({
  contact,
  act,
  onClose,
}: {
  contact: Person | null;
  act: (b: unknown) => Promise<void>;
  onClose: () => void;
}) {
  const [card, setCard] = useState({
    name: contact?.name ?? "",
    organization: contact?.organization ?? "",
    role: contact?.role ?? "",
    how_met: contact?.how_met ?? "",
    context: "",
    notes: contact?.relationship_notes ?? "",
    next_follow_up_date: contact?.next_follow_up_date ?? "",
  });
  const [filled, setFilled] = useState<Set<string>>(new Set());
  const [found, setFound] = useState<Research | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [points, setPoints] = useState<string[]>([]);
  const [busy, setBusy] = useState<"" | "research" | "chat" | "save">("");
  const [error, setError] = useState("");
  const log = useRef<HTMLOListElement>(null);
  const person = {
    name: card.name.trim(),
    organization: card.organization || null,
    role: card.role || null,
    how_met: card.how_met || null,
    context: card.context || null,
    notes: card.notes || null,
  };
  const set = (k: keyof typeof card) => (v: string) =>
    setCard((c) => ({ ...c, [k]: v }));
  const addNotes = (lines: string[]) =>
    setCard((c) => ({
      ...c,
      notes: [c.notes.trim(), ...lines.map((l) => `• ${l}`)]
        .filter(Boolean)
        .join("\n")
        .slice(0, 4000),
    }));

  async function research() {
    if (!person.name) return setError("Add their name first.");
    setBusy("research");
    setError("");
    try {
      setFound(
        await calendarRequest<Research>("/api/v1/people/prep", {
          method: "POST",
          body: JSON.stringify({ mode: "research", person }),
        }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "The search didn't work.");
    } finally {
      setBusy("");
    }
  }

  async function send(message: string) {
    const text = message.trim();
    if (!text) return;
    if (!person.name) return setError("Add their name first.");
    setBusy("chat");
    setError("");
    const before = turns;
    setTurns([...before, { role: "user", text }]);
    setDraft("");
    try {
      const { reply } = await calendarRequest<{ reply: ChatReply }>(
        "/api/v1/people/prep",
        {
          method: "POST",
          body: JSON.stringify({
            mode: "chat",
            person,
            research: found?.research ?? null,
            turns: before,
            message: text,
          }),
        },
      );
      const said = [reply.reply, reply.question].filter(Boolean).join("\n\n");
      setTurns((t) => [...t, { role: "model", text: said || "Got it." }]);
      const f = reply.fields;
      const changed = new Set<string>();
      setCard((c) => {
        const next = { ...c };
        for (const k of ["organization", "role", "how_met"] as const)
          if (f[k] && f[k] !== c[k]) {
            next[k] = f[k]!;
            changed.add(k);
          }
        if (f.next_follow_up_date) {
          next.next_follow_up_date = f.next_follow_up_date;
          changed.add("next_follow_up_date");
        }
        if (f.add_notes?.length) {
          next.notes = [c.notes.trim(), ...f.add_notes.map((l) => `• ${l}`)]
            .filter(Boolean)
            .join("\n")
            .slice(0, 4000);
          changed.add("notes");
        }
        return next;
      });
      setFilled((s) => new Set([...s, ...changed]));
      if (reply.talking_points.length)
        setPoints((p) => [...new Set([...p, ...reply.talking_points])]);
      requestAnimationFrame(() =>
        log.current?.lastElementChild?.scrollIntoView({ block: "nearest" }),
      );
    } catch (e) {
      setTurns(before);
      setDraft(text);
      setError(e instanceof Error ? e.message : "Gemini didn't answer.");
    } finally {
      setBusy("");
    }
  }

  async function save() {
    if (!person.name) return setError("Add their name first.");
    setBusy("save");
    setError("");
    try {
      await act({
        action: "save_contact",
        ...(contact ? { id: contact.id, version: contact.version } : {}),
        name: person.name,
        organization: person.organization,
        role: person.role,
        how_met: person.how_met,
        relationship_notes: card.notes.slice(0, 4000),
        next_follow_up_date: card.next_follow_up_date || null,
        ...(contact
          ? { birthday: contact.birthday ?? null, photo: contact.photo ?? null }
          : {}),
      });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save.");
      setBusy("");
    }
  }

  const field = (
    k: keyof typeof card,
    label: string,
    props: Record<string, unknown> = {},
  ) => (
    <label className={filled.has(k) ? "prep-filled" : undefined}>
      {label}
      {filled.has(k) && <span className="prep-tag">from chat</span>}
      <input
        value={card[k]}
        onChange={(e) => set(k)(e.currentTarget.value)}
        {...props}
      />
    </label>
  );
  const r = found?.research;
  return (
    <Modal
      open
      title={
        contact ? `Prepare to meet ${contact.name}` : "Prepare to meet someone"
      }
      description="Gemini researches them on the web and helps you fill in their card. Nothing is saved until you press Save."
      onOpenChange={(o) => !o && onClose()}
    >
      <div className="prep">
        <section className="prep-card" aria-label="Their card">
          {field("name", "Name", { required: true, maxLength: 120 })}
          <div className="prep-row">
            {field("organization", "Organization", { maxLength: 200 })}
            {field("role", "Role", { maxLength: 200 })}
          </div>
          {field("how_met", "How you met (or will meet)", { maxLength: 500 })}
          {field("context", "Anything that helps find them", {
            maxLength: 1000,
            placeholder: "e.g. SFU alum, spoke at the Beedie career fair",
          })}
          <label className={filled.has("notes") ? "prep-filled" : undefined}>
            Notes
            {filled.has("notes") && <span className="prep-tag">from chat</span>}
            <textarea
              rows={4}
              value={card.notes}
              maxLength={4000}
              onChange={(e) => set("notes")(e.currentTarget.value)}
            />
          </label>
          {field("next_follow_up_date", "Follow up on", { type: "date" })}
        </section>

        <section className="prep-research" aria-label="Research online">
          <div className="prep-head">
            <h3>
              <Search size={15} aria-hidden /> Research online
            </h3>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!!busy || !person.name}
              onClick={() => void research()}
            >
              {busy === "research"
                ? "Searching…"
                : found
                  ? "Search again"
                  : "Search the web"}
            </Button>
          </div>
          {!found && (
            <p className="small muted">
              Looks up their public LinkedIn, company and news pages. Add their
              organization or role so Gemini finds the right person.
            </p>
          )}
          {found && r && (
            <div className="prep-found">
              <p className={`prep-identity prep-identity-${r.identity}`}>
                <b>{IDENTITY[r.identity]}.</b> {r.identity_note}
              </p>
              {r.summary && r.identity !== "not_found" && <p>{r.summary}</p>}
              {(
                [
                  ["Background", r.background],
                  ["Recently", r.recent],
                  ["Common ground with you", r.common_ground],
                  ["Talking points", r.talking_points],
                  ["Questions to ask", r.questions],
                  ["Couldn't confirm", r.unknowns],
                ] as [string, string[]][]
              )
                .filter(([, items]) => items.length)
                .map(([title, items]) => (
                  <div key={title}>
                    <h4>{title}</h4>
                    <ul>
                      {items.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              <div className="prep-links">
                <a
                  href={found.linkedin_search}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Search LinkedIn for {person.name}{" "}
                  <ExternalLink size={12} aria-hidden />
                </a>
                {r.identity !== "not_found" && (
                  <button
                    type="button"
                    className="td-link"
                    onClick={() =>
                      addNotes([
                        ...(r.summary ? [r.summary] : []),
                        ...r.talking_points
                          .slice(0, 3)
                          .map((t) => `Talk about: ${t}`),
                      ])
                    }
                  >
                    Add to notes
                  </button>
                )}
              </div>
              {found.sources.length > 0 && (
                <details>
                  <summary>Sources ({found.sources.length})</summary>
                  <ol className="prep-sources">
                    {found.sources.map((s) => (
                      <li key={s.uri}>
                        <a
                          href={s.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {s.title}
                        </a>
                      </li>
                    ))}
                  </ol>
                </details>
              )}
            </div>
          )}
        </section>

        <section className="prep-chat" aria-label="Talk it through">
          <div className="prep-head">
            <h3>
              <Sparkles size={15} aria-hidden /> Talk it through
            </h3>
          </div>
          {!turns.length && (
            <div className="prep-starters">
              {[
                `Help me get to know ${person.name || "them"}`,
                "I just met them, help me remember it",
                "What should I ask them?",
              ].map((s) => (
                <button
                  type="button"
                  key={s}
                  className="prep-starter"
                  disabled={!!busy || !person.name}
                  onClick={() => void send(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          <ol className="prep-log" ref={log} aria-live="polite">
            {turns.map((t, i) => (
              <li key={i} className={`prep-turn prep-${t.role}`}>
                {t.text}
              </li>
            ))}
            {busy === "chat" && (
              <li className="prep-turn prep-model prep-wait">Thinking…</li>
            )}
          </ol>
          {points.length > 0 && (
            <details>
              <summary>Talking points ({points.length})</summary>
              <ul>
                {points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <button
                type="button"
                className="td-link"
                onClick={() => addNotes(points.map((p) => `Talk about: ${p}`))}
              >
                Add to notes
              </button>
            </details>
          )}
          <form
            className="prep-input"
            onSubmit={(e) => {
              e.preventDefault();
              void send(draft);
            }}
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.currentTarget.value)}
              placeholder="Tell Gemini about them…"
              aria-label="Message Gemini"
              maxLength={4000}
              disabled={busy === "chat"}
            />
            <Button
              type="submit"
              size="sm"
              disabled={!!busy || !draft.trim()}
              aria-label="Send"
            >
              <Send size={14} aria-hidden />
            </Button>
          </form>
        </section>

        {error && (
          <p role="alert" className="error-message">
            {error}
          </p>
        )}
        <div className="prep-actions">
          <Button type="button" variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button
            type="button"
            disabled={!!busy || !person.name}
            onClick={() => void save()}
          >
            {busy === "save"
              ? "Saving…"
              : contact
                ? "Save card"
                : "Add to People"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
