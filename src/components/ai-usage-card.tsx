"use client";
import { useEffect, useState } from "react";
import { calendarRequest } from "./use-calendar";
import { FEATURE_LABEL, PROVIDER, type AiUsage } from "@/lib/ai/usage";

const dayLabel = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString("en-CA", {
    weekday: "narrow",
  });

/** Every AI request Life OS sent for you: per day, per feature, and where it went. */
export function AiUsageCard() {
  const [usage, setUsage] = useState<AiUsage | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    calendarRequest<AiUsage>("/api/v1/ai/usage")
      .then(setUsage)
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Couldn't load AI use."),
      );
  }, []);
  const peak = Math.max(
    1,
    ...(usage?.days ?? []).map((d) => d.gemini + d.groq),
  );
  const total = (usage?.days ?? []).reduce((n, d) => n + d.gemini + d.groq, 0);
  return (
    <div className="ai-usage" aria-label="AI requests">
      <div className="ai-usage-head">
        <h3>AI requests</h3>
        <p className="ai-usage-today">
          <b>{usage ? usage.today : "–"}</b> today
          <span className="muted"> · {usage ? total : "–"} in 14 days</span>
        </p>
      </div>
      {error && <p className="small muted">{error}</p>}
      {usage && (
        <>
          <ol
            className="ai-usage-bars"
            aria-label="Requests per day, last 14 days"
          >
            {usage.days.map((d) => {
              const n = d.gemini + d.groq;
              return (
                <li
                  key={d.day}
                  title={`${d.day}: ${n} (${d.gemini} Gemini, ${d.groq} Groq)`}
                >
                  <span
                    className="ai-usage-stack"
                    style={{ height: `${(n / peak) * 100}%` }}
                  >
                    <span
                      className="ai-usage-gemini"
                      style={{ flexGrow: d.gemini }}
                    />
                    <span
                      className="ai-usage-groq"
                      style={{ flexGrow: d.groq }}
                    />
                  </span>
                  <span className="ai-usage-day" aria-hidden>
                    {dayLabel(d.day)}
                  </span>
                  <span className="sr-only">
                    {d.day}: {n} requests
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="ai-usage-key small">
            <span className="ai-usage-dot ai-usage-gemini" /> Google Gemini
            <span className="ai-usage-dot ai-usage-groq" /> Groq
          </p>
          {usage.features.length ? (
            <table className="ai-usage-table">
              <thead>
                <tr>
                  <th>What</th>
                  <th>Goes to</th>
                  <th>Today</th>
                  <th>14 days</th>
                </tr>
              </thead>
              <tbody>
                {usage.features.map((f) => (
                  <tr key={`${f.feature}:${f.provider}`}>
                    <td>{FEATURE_LABEL[f.feature]}</td>
                    <td>{PROVIDER[f.provider].name}</td>
                    <td>{f.today}</td>
                    <td>
                      {f.total}
                      {f.failed ? (
                        <span className="muted"> ({f.failed} failed)</span>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="small muted">No AI requests in the last 14 days.</p>
          )}
          <ul className="ai-usage-where small">
            {Object.values(PROVIDER).map((p) => (
              <li key={p.host}>
                <b>{p.name}</b> ({p.host}): {p.note}
              </li>
            ))}
            <li>
              Only the request is sent, from Life OS&apos;s server; nothing else
              in your account is shared with these services. Every AI request
              has been counted here since Dec 3, 2026.
            </li>
          </ul>
        </>
      )}
    </div>
  );
}
