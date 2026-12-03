"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { formatInTimeZone } from "date-fns-tz";
import { Flame, Timer, Trophy, Sunrise } from "lucide-react";
import { calendarRequest } from "./use-calendar";
import type { AcademicData } from "./academic-editor";
import { useCurrentTime } from "./use-current-time";
import { visibleCourses } from "@/lib/course-visibility";
import {
  heatWeeks,
  hoursText,
  logSessions,
  perCourse,
  studyStats,
  type LoggedSession,
  type StudySession,
} from "@/lib/study-log";

const ZONE = "America/Vancouver";
const COLOURS = [
  "var(--area-school)",
  "var(--area-study)",
  "var(--area-gym)",
  "var(--area-career)",
  "var(--warning)",
  "var(--area-ball)",
];
const hourName = (h: number) =>
  h === 0
    ? "midnight"
    : h === 12
      ? "noon"
      : h < 12
        ? `${h} am`
        : `${h - 12} pm`;

/**
 * Every study session you've timed or logged, as pictures: a 24-hour clock
 * of when you study, a heat map of the last 16 weeks, where the time went by
 * course, and the full list.
 */
export function StudyLogPage() {
  const [data, setData] = useState<AcademicData | null>(null);
  const [error, setError] = useState("");
  const now = useCurrentTime();
  const today = formatInTimeZone(now, ZONE, "yyyy-MM-dd");
  useEffect(() => {
    let live = true;
    calendarRequest<AcademicData>("/api/v1/academics")
      .then((d) => live && setData(d))
      .catch(
        (e) =>
          live &&
          setError(
            e instanceof Error ? e.message : "Couldn't load your study log.",
          ),
      );
    return () => {
      live = false;
    };
  }, []);

  const view = useMemo(() => {
    if (!data) return null;
    const log = logSessions(
      data.study_sessions as unknown as StudySession[],
      ZONE,
    );
    const shelf = visibleCourses(
      data.academic_terms,
      data.courses,
      null,
    ).courses;
    const ordered = [
      ...shelf,
      ...data.courses.filter((c) => !shelf.includes(c)),
    ];
    const course = new Map(
      ordered.map((c, i) => [
        c.id,
        {
          code: String(c.code ?? "Course"),
          title: String(c.title ?? ""),
          colour: COLOURS[i % COLOURS.length],
        },
      ]),
    );
    const topic = new Map(
      data.study_topics.map((t) => [t.id, String(t.title ?? "")]),
    );
    return { log, course, topic, stats: studyStats(log, today) };
  }, [data, today]);

  if (error)
    return (
      <div className="page study-log-page">
        <h1>Study log</h1>
        <p role="alert" className="error-message">
          {error}
        </p>
      </div>
    );
  if (!view)
    return (
      <div className="page study-log-page">
        <h1>Study log</h1>
        <p className="muted">Loading your sessions…</p>
      </div>
    );
  const { log, course, topic, stats } = view;
  const colourOf = (id: string) =>
    course.get(id)?.colour ?? "var(--area-other)";
  const codeOf = (id: string) => course.get(id)?.code ?? "Course";
  const delta = stats.weekMinutes - stats.lastWeekMinutes;

  return (
    <div className="page study-log-page">
      <header className="sl-hero">
        <div>
          <p className="sl-eyebrow">Study log</p>
          <h1>
            <span className="sl-big">{hoursText(stats.weekMinutes)}</span> this
            week
          </h1>
          <p className="sl-sub">
            {stats.lastWeekMinutes || stats.weekMinutes
              ? delta >= 0
                ? `${hoursText(delta)} more than last week`
                : `${hoursText(-delta)} less than last week`
              : "Start the timer in the top bar and your sessions land here."}
          </p>
        </div>
        <ul className="sl-badges">
          <li>
            <Flame size={18} aria-hidden />
            <b>{stats.streak}</b>
            <span>
              day streak
              {stats.bestStreak > stats.streak
                ? ` · best ${stats.bestStreak}`
                : ""}
            </span>
          </li>
          <li>
            <Trophy size={18} aria-hidden />
            <b>{stats.longest ? hoursText(stats.longest.minutes) : "–"}</b>
            <span>longest session</span>
          </li>
          <li>
            <Sunrise size={18} aria-hidden />
            <b>{stats.peakHour === null ? "–" : hourName(stats.peakHour)}</b>
            <span>your study hour</span>
          </li>
          <li>
            <Timer size={18} aria-hidden />
            <b>{hoursText(stats.totalMinutes)}</b>
            <span>
              in {stats.sessions} session{stats.sessions === 1 ? "" : "s"}
            </span>
          </li>
        </ul>
      </header>

      {log.length === 0 ? (
        <p className="sl-empty">
          No study sessions yet. Press <b>Study</b> in the top bar to start the
          timer; when you stop it, pick the course and it shows up here.
        </p>
      ) : (
        <>
          <div className="sl-grid">
            <section className="sl-card" aria-label="When you study">
              <h2>When you study</h2>
              <StudyClock log={log} colourOf={colourOf} codeOf={codeOf} />
            </section>
            <section className="sl-card" aria-label="Where the time went">
              <h2>Last 30 days by course</h2>
              <CourseBars
                rows={perCourse(log, today, 30)}
                colourOf={colourOf}
                codeOf={codeOf}
              />
            </section>
          </div>
          <section className="sl-card" aria-label="Every day you studied">
            <h2>Last 16 weeks</h2>
            <HeatMap perDay={stats.perDay} today={today} />
          </section>
          <section className="sl-card" aria-label="All sessions">
            <h2>Every session</h2>
            <SessionList
              log={log}
              colourOf={colourOf}
              codeOf={codeOf}
              topicOf={(id) => (id ? topic.get(id) : undefined)}
            />
          </section>
        </>
      )}
      <p className="small muted">
        Sessions come from the study timer and from{" "}
        <Link href="/areas/academics">School</Link> → a course → Sessions, where
        you can edit or add one.
      </p>
    </div>
  );
}

/** A 24-hour dial: each session is an arc at the time you studied, newest on the outside. */
function StudyClock({
  log,
  colourOf,
  codeOf,
}: {
  log: LoggedSession[];
  colourOf: (id: string) => string;
  codeOf: (id: string) => string;
}) {
  const timed = log.filter((s) => s.startMinute !== null).slice(0, 40);
  const size = 300,
    c = size / 2,
    inner = 40,
    outer = 118;
  const ring = timed.length
    ? Math.max(3, Math.min(10, (outer - inner) / timed.length))
    : 6;
  const point = (minute: number, r: number) => {
    const a = (minute / 1440) * 2 * Math.PI - Math.PI / 2;
    return [c + r * Math.cos(a), c + r * Math.sin(a)];
  };
  const arc = (start: number, minutes: number, r: number) => {
    const end = start + Math.min(minutes, 1439);
    const [x1, y1] = point(start, r);
    const [x2, y2] = point(end, r);
    return `M ${x1} ${y1} A ${r} ${r} 0 ${end - start > 720 ? 1 : 0} 1 ${x2} ${y2}`;
  };
  return (
    <figure className="sl-clock">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`${timed.length} timed sessions on a 24-hour clock`}
      >
        <circle cx={c} cy={c} r={outer + 8} className="sl-clock-face" />
        <circle cx={c} cy={c} r={inner - 6} className="sl-clock-core" />
        <text
          x={c}
          y={c}
          className="sl-clock-mid"
          textAnchor="middle"
          dominantBaseline="middle"
        >
          24h
        </text>
        {Array.from({ length: 24 }, (_, h) => {
          const [x1, y1] = point(h * 60, outer + 4);
          const [x2, y2] = point(h * 60, outer + (h % 6 ? 7 : 12));
          return (
            <line key={h} x1={x1} y1={y1} x2={x2} y2={y2} className="sl-tick" />
          );
        })}
        {[0, 6, 12, 18].map((h) => {
          const [x, y] = point(h * 60, outer + 24);
          return (
            <text
              key={h}
              x={x}
              y={y}
              className="sl-hour"
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {h === 0
                ? "12a"
                : h === 12
                  ? "12p"
                  : h < 12
                    ? `${h}a`
                    : `${h - 12}p`}
            </text>
          );
        })}
        {timed.map((s, i) => (
          <path
            key={s.id}
            d={arc(s.startMinute!, Math.max(s.minutes, 6), outer - i * ring)}
            strokeWidth={Math.max(2, ring - 1.5)}
            strokeLinecap="round"
            fill="none"
            className="sl-arc"
            style={{
              stroke: colourOf(s.course_id),
              animationDelay: `${i * 40}ms`,
            }}
          >
            <title>
              {`${codeOf(s.course_id)} · ${s.day} · ${hoursText(s.minutes)}`}
            </title>
          </path>
        ))}
      </svg>
      <figcaption className="small muted">
        Newest sessions on the outside ring.
      </figcaption>
    </figure>
  );
}

function CourseBars({
  rows,
  colourOf,
  codeOf,
}: {
  rows: { course_id: string; minutes: number }[];
  colourOf: (id: string) => string;
  codeOf: (id: string) => string;
}) {
  if (!rows.length)
    return <p className="small muted">Nothing in the last 30 days.</p>;
  const total = rows.reduce((n, r) => n + r.minutes, 0);
  return (
    <>
      <div className="sl-stack" aria-hidden>
        {rows.map((r) => (
          <span
            key={r.course_id}
            style={{ flexGrow: r.minutes, background: colourOf(r.course_id) }}
          />
        ))}
      </div>
      <ul className="sl-courses">
        {rows.map((r) => (
          <li key={r.course_id}>
            <span
              className="sl-dot"
              style={{ background: colourOf(r.course_id) }}
            />
            <b>{codeOf(r.course_id)}</b>
            <span className="sl-bar">
              <span
                style={{
                  width: `${(r.minutes / rows[0].minutes) * 100}%`,
                  background: colourOf(r.course_id),
                }}
              />
            </span>
            <span className="sl-mins">
              {hoursText(r.minutes)}{" "}
              <span className="muted">
                {Math.round((r.minutes / total) * 100)}%
              </span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function HeatMap({
  perDay,
  today,
}: {
  perDay: Map<string, number>;
  today: string;
}) {
  const weeks = heatWeeks(today, 16);
  const level = (m: number) =>
    m <= 0 ? 0 : m < 30 ? 1 : m < 60 ? 2 : m < 120 ? 3 : 4;
  return (
    <div className="sl-heat-wrap">
      <div className="sl-heat" role="grid" aria-label="Minutes studied per day">
        {weeks.map((w) => (
          <div className="sl-heat-week" role="row" key={w[0]}>
            {w.map((d) => {
              const m = perDay.get(d) ?? 0;
              return (
                <span
                  role="gridcell"
                  key={d}
                  className={`sl-heat-day l${d > today ? "x" : level(m)}${d === today ? " today" : ""}`}
                  title={`${d}: ${m ? hoursText(m) : "no study"}`}
                  aria-label={`${d}: ${m ? hoursText(m) : "no study"}`}
                />
              );
            })}
          </div>
        ))}
      </div>
      <p className="sl-heat-key small muted" aria-hidden>
        Less
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className={`sl-heat-day l${l}`} />
        ))}
        More
      </p>
    </div>
  );
}

function SessionList({
  log,
  colourOf,
  codeOf,
  topicOf,
}: {
  log: LoggedSession[];
  colourOf: (id: string) => string;
  codeOf: (id: string) => string;
  topicOf: (id: string | null) => string | undefined;
}) {
  const [limit, setLimit] = useState(20);
  const days: [string, LoggedSession[]][] = [];
  for (const s of log.slice(0, limit)) {
    const last = days.at(-1);
    if (last && last[0] === s.day) last[1].push(s);
    else days.push([s.day, [s]]);
  }
  const time = (iso: string) => formatInTimeZone(iso, ZONE, "h:mm a");
  return (
    <>
      <ol className="sl-days">
        {days.map(([day, items]) => (
          <li key={day}>
            <h3>
              {formatInTimeZone(`${day}T12:00:00Z`, "UTC", "EEEE, MMM d")}
              <span className="muted">
                {" "}
                · {hoursText(items.reduce((n, s) => n + s.minutes, 0))}
              </span>
            </h3>
            <ul>
              {items.map((s) => (
                <li
                  key={s.id}
                  className="sl-session"
                  style={{ ["--c" as string]: colourOf(s.course_id) }}
                >
                  <span className="sl-chip">{codeOf(s.course_id)}</span>
                  <span className="sl-when">
                    {s.start_at && s.end_at
                      ? `${time(s.start_at)} – ${time(s.end_at)}`
                      : "Logged"}
                  </span>
                  <b className="sl-len">{hoursText(s.minutes)}</b>
                  {(topicOf(s.topic_id) || s.notes) && (
                    <span className="sl-what">
                      {[topicOf(s.topic_id), s.notes]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      {log.length > limit && (
        <button
          type="button"
          className="td-link"
          onClick={() => setLimit((n) => n + 30)}
        >
          Show more sessions
        </button>
      )}
    </>
  );
}
