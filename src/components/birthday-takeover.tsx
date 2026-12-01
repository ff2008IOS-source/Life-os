"use client";
import { useEffect, useRef, useState } from "react";
import { usePreference } from "./use-preference";
import { calendarRequest } from "./use-calendar";
import { Avatar } from "./living";

type Today = {
  today: string;
  owner: { name: string; age: number | null } | null;
  people: {
    id: string;
    name: string;
    photo: string | null;
    age: number | null;
  }[];
};

const COLOURS = [
  "var(--area-ball)",
  "var(--area-school)",
  "var(--area-career)",
  "var(--area-study)",
  "var(--area-gym)",
  "#f4b23e",
];
/** Fixed, varied positions so every birthday looks the same and nothing jumps. */
const CONFETTI = Array.from({ length: 46 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: ((i * 13) % 40) / 10,
  duration: 5 + ((i * 7) % 5),
  size: 6 + ((i * 5) % 7),
  turn: (i * 53) % 360,
  colour: COLOURS[i % COLOURS.length],
  round: i % 3 === 0,
}));
const BALLOONS = [
  { left: 6, delay: 0, colour: COLOURS[0], size: 1 },
  { left: 18, delay: 1.2, colour: COLOURS[5], size: 0.8 },
  { left: 78, delay: 0.6, colour: COLOURS[1], size: 1.1 },
  { left: 90, delay: 1.8, colour: COLOURS[3], size: 0.85 },
  { left: 64, delay: 2.4, colour: COLOURS[2], size: 0.7 },
];
const first = (name: string) => name.trim().split(/\s+/)[0] || name;

/**
 * The first time Life OS opens on a birthday (yours or someone's in Growth),
 * the page belongs to the birthday. Shown once per day, then out of the way.
 */
export function BirthdayTakeover() {
  const [seen, setSeen] = usePreference<string | null>("birthday_seen", null);
  const [today, setToday] = useState<Today | null>(null);
  const [open, setOpen] = useState(false);
  const [reminded, setReminded] = useState<string[]>([]);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    let live = true;
    void calendarRequest<Today>("/api/v1/birthdays")
      .then((d) => {
        if (!live) return;
        setToday(d);
        if ((d.owner || d.people.length) && seen !== d.today) setOpen(true);
      })
      .catch(() => {
        /* Birthdays are a nicety; the day carries on without them. */
      });
    return () => {
      live = false;
    };
    // Checked once when Life OS opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!open) return;
    button.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  if (!open || !today) return null;
  function close() {
    setOpen(false);
    if (today) setSeen(today.today);
  }
  const people = today.people;
  const owner = today.owner;
  const date = new Date(today.today + "T12:00:00").toLocaleDateString("en-CA", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  return (
    <div
      className="bday"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bday-title"
    >
      <div className="bday-sky" aria-hidden>
        {CONFETTI.map((c, i) => (
          <i
            key={i}
            className={`bday-bit ${c.round ? "round" : ""}`}
            style={{
              left: `${c.left}%`,
              width: c.size,
              height: c.round ? c.size : c.size * 1.8,
              background: c.colour,
              animationDelay: `${c.delay}s`,
              animationDuration: `${c.duration}s`,
              transform: `rotate(${c.turn}deg)`,
            }}
          />
        ))}
        {BALLOONS.map((b, i) => (
          <span
            key={i}
            className="bday-balloon"
            style={{
              left: `${b.left}%`,
              animationDelay: `${b.delay}s`,
              ["--balloon" as string]: b.colour,
              ["--scale" as string]: b.size,
            }}
          />
        ))}
      </div>
      <div className="bday-card">
        <span className="bday-date">{date}</span>
        {owner ? (
          <>
            <h1 id="bday-title" className="bday-title">
              Happy birthday
              {owner.name ? (
                <>
                  ,<br />
                  <em>{first(owner.name)}</em>
                </>
              ) : null}
            </h1>
            <p className="bday-line">
              {owner.age
                ? `${owner.age} today. The plan can wait a minute; enjoy it.`
                : "The plan can wait a minute; enjoy it."}
            </p>
          </>
        ) : people.length === 1 ? (
          <>
            <div className="bday-photo">
              <Avatar
                name={people[0].name}
                photo={people[0].photo}
                size={128}
              />
            </div>
            <h1 id="bday-title" className="bday-title">
              It&rsquo;s <em>{first(people[0].name)}</em>&rsquo;s birthday
            </h1>
            <p className="bday-line">
              {people[0].age
                ? `${people[0].name} turns ${people[0].age} today.`
                : `${people[0].name} has a birthday today.`}{" "}
              A short message goes a long way.
            </p>
          </>
        ) : (
          <>
            <div className="bday-photos">
              {people.slice(0, 5).map((p) => (
                <Avatar key={p.id} name={p.name} photo={p.photo} size={84} />
              ))}
            </div>
            <h1 id="bday-title" className="bday-title">
              <em>{people.length}</em> birthdays today
            </h1>
            <p className="bday-line">
              {people.map((p) => first(p.name)).join(", ")}.
            </p>
          </>
        )}
        {owner && people.length > 0 && (
          <p className="bday-also">
            Also today: {people.map((p) => p.name).join(", ")}.
          </p>
        )}
        <div className="bday-actions">
          {people.map((p) =>
            reminded.includes(p.id) ? (
              <span key={p.id} className="bday-done" role="status">
                Reminder added for {first(p.name)}
              </span>
            ) : (
              <button
                key={p.id}
                type="button"
                className="bday-secondary"
                onClick={async () => {
                  try {
                    await calendarRequest("/api/v1/tasks", {
                      method: "POST",
                      body: JSON.stringify({
                        title: `Wish ${p.name} a happy birthday`,
                        status: "planned",
                        due_date: today.today,
                        estimated_minutes: 15,
                      }),
                    });
                    setReminded((r) => [...r, p.id]);
                  } catch {
                    /* The button stays so it can be tried again. */
                  }
                }}
              >
                Remind me to message {first(p.name)}
              </button>
            ),
          )}
          <button
            ref={button}
            type="button"
            className="bday-primary"
            onClick={close}
          >
            {owner ? "Start my day" : "Continue to Today"}
          </button>
        </div>
      </div>
    </div>
  );
}
