"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { fromZonedTime, formatInTimeZone } from "date-fns-tz";
import { Button } from "./ui/button";
import type { canvasStatus } from "@/lib/canvas/service";
type Status = Awaited<ReturnType<typeof canvasStatus>>;
async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });
  const d = await r.json();
  if (!r.ok) throw Error(d.error?.message ?? "Canvas request failed.");
  return d;
}
export function CanvasPanel({ embedded = false }: { embedded?: boolean } = {}) {
  const [state, setState] = useState<Status | null>(null),
    [token, setToken] = useState(""),
    [expiry, setExpiry] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [error, setError] = useState("");
  const reload = async () =>
    setState(await call<Status>("/api/canvas/connection"));
  useEffect(() => {
    let live = true;
    void call<Status>("/api/canvas/connection")
      .then((d) => {
        if (live) setState(d);
      })
      .catch((e) => {
        if (live) setError(e.message);
      });
    return () => {
      live = false;
    };
  }, []);
  const pending =
    state?.resources.filter(
      (j) => !j.last_error && (!j.last_success_at || !!j.next_url),
    ).length ?? 0;
  async function sync() {
    setBusy(true);
    setError("");
    try {
      let count = 0;
      for (let i = 0; i < 40; i++) {
        const d = await call<{
          processed: number;
          pending: number;
          errors: string[];
        }>(
          "/api/canvas/sync" +
            (i === 0 ? `?discover=true${pending ? "" : "&refresh=true"}` : ""),
          {
            method: "POST",
          },
        );
        count += d.processed;
        setMessage(
          `${count} items checked. ${d.pending ? "More updates are waiting." : "Check complete."}`,
        );
        if (d.errors.length) {
          setError(d.errors.join(" "));
        }
        if (!d.pending) break;
        if (i === 39)
          setMessage(
            "Progress saved. Select Continue sync to finish remaining resources.",
          );
      }
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sync failed.");
    } finally {
      try {
        await reload();
      } catch {}
      setBusy(false);
    }
  }
  return (
    <section className="panel settings-panel canvas-panel">
      <div className="academic-toolbar">
        {embedded ? <h3>Manage connection</h3> : <h1>SFU Canvas</h1>}
        {!embedded && (
          <Link className="text-link" href="/settings?section=integrations">
            Settings
          </Link>
        )}
      </div>
      <p className="muted small">
        Your courses, deadlines and grades, connected. Life OS never changes
        your Canvas records.
      </p>
      <p role="status">{state ? connectionLabel(state) : "Checking…"}</p>
      {state?.connection?.expires_at && (
        <p className="small">
          Canvas access expires{" "}
          {formatInTimeZone(
            state.connection.expires_at,
            "America/Vancouver",
            "MMM d, yyyy h:mm a",
          )}{" "}
          .
        </p>
      )}
      {state?.warning !== null && state?.warning !== undefined && (
        <p className="notice">
          {state.warning === 0
            ? "Canvas access expired. Add a new access token to keep syncing."
            : `Canvas access expires in ${state.warning} day${state.warning === 1 ? "" : "s"}. Add a new access token before then.`}
        </p>
      )}
      <p className="form-hint">
        Last updated:{" "}
        {state?.connection?.last_sync_at
          ? formatInTimeZone(
              state.connection.last_sync_at,
              "America/Vancouver",
              "MMM d, h:mm a",
            )
          : "Not updated yet"}
        . {state?.stale ? "Data may be stale." : ""}
      </p>
      <form
        className="academic-form"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          try {
            await call("/api/canvas/connection", {
              method: "POST",
              body: JSON.stringify({
                token,
                expires_at: fromZonedTime(
                  expiry,
                  "America/Vancouver",
                ).toISOString(),
              }),
            });
            setToken("");
            window.dispatchEvent(new Event("lifeos:canvas-key"));
            setMessage(
              "Canvas connected. Select Sync now to bring in your courses.",
            );
            await reload();
          } catch (e) {
            setError(e instanceof Error ? e.message : "Connection failed.");
          } finally {
            setBusy(false);
          }
        }}
      >
        {state?.health && (
          <details className="metric-details">
            <summary>Connection details</summary>
            <p className="form-hint">
              {state.health.academic_stale_count === 0
                ? "Academic resources are within their refresh targets."
                : `${state.health.academic_stale_count} academic resources need refresh.`}
              {state.health.restricted_count > 0
                ? ` ${state.health.restricted_count} resource listings are unavailable to this Canvas account; permitted module-linked sources can still sync.`
                : ""}
              {state.health.material_backlog_count > 0
                ? ` ${state.health.material_backlog_count} material jobs are waiting for refresh.`
                : ""}
            </p>
          </details>
        )}
        <label>
          Canvas access token
          <input
            type="password"
            required
            autoComplete="off"
            maxLength={4096}
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
        </label>
        <label>
          Actual token expiry (Vancouver)
          <input
            type="datetime-local"
            required
            value={expiry}
            onChange={(e) => setExpiry(e.target.value)}
          />
        </label>
        <p className="form-hint">
          Your token is stored securely and never shown again. Replacing it
          keeps your courses and history. Keep it private; only enter it here.
        </p>
        <Button disabled={busy || !token || !expiry}>
          Verify and save token
        </Button>
      </form>
      <div className="career-import-actions">
        <Button
          disabled={
            busy ||
            !state?.connected ||
            !state.connection?.enabled ||
            state.warning === 0
          }
          onClick={() => void sync()}
        >
          {busy ? "Working…" : pending ? "Continue sync" : "Sync now"}
        </Button>
        {state?.connected && (
          <Button
            variant="outline"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await call("/api/canvas/connection", {
                  method: "PATCH",
                  body: JSON.stringify({ enabled: !state.connection?.enabled }),
                });
                await reload();
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          >
            {state.connection?.enabled ? "Pause sync" : "Resume sync"}
          </Button>
        )}
        {state?.connected && (
          <Button
            variant="ghost"
            disabled={busy}
            onClick={async () => {
              if (
                !confirm(
                  "Remove the stored Canvas token? Imported academic history will remain.",
                )
              )
                return;
              try {
                await call("/api/canvas/connection", { method: "DELETE" });
                await reload();
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          >
            Remove connection
          </Button>
        )}
      </div>
      {state?.connection?.last_error &&
        !/Canvas HTTP (403|404|406)/.test(state.connection.last_error) && (
          <p role="alert" className="error-message">
            {state.connection.last_error}
          </p>
        )}
      {message && (
        <p role="status" className="small">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="error-message">
          {error}
        </p>
      )}
      {!!state?.conflicts.length && (
        <details>
          <summary>
            Academic records needing review ({state.conflicts.length}
            {state.conflicts_truncated ? "+" : ""})
          </summary>
          {state.conflicts.map((c) => (
            <div className="small" key={c.resource_type + c.canvas_id}>
              {c.resource_type} {c.canvas_id}: {c.conflict}
              {["course", "assignment", "assignment_group"].includes(
                c.resource_type,
              ) && (
                <ConflictReview
                  type={c.resource_type}
                  id={c.canvas_id}
                  onSaved={reload}
                />
              )}
            </div>
          ))}
        </details>
      )}
      {pending > 0 && (
        <p role="status" className="small">
          More course updates are waiting. Your saved information is available.
          Select Continue sync to finish; you don’t need a new token.
        </p>
      )}
      <details>
        <summary>Detailed connection status</summary>
        {state?.resources.map((j) => (
          <p className="small" key={j.job_key}>
            {j.resource_type}:{" "}
            {j.last_error ??
              (j.next_url
                ? "Import in progress"
                : j.last_success_at
                  ? `Last checked ${formatInTimeZone(j.last_success_at, "America/Vancouver", "MMM d, h:mm a")}`
                  : "Not imported yet")}
          </p>
        ))}
        {state?.resources_truncated && (
          <p>More resource statuses exist than this view can display.</p>
        )}
      </details>
      <Link className="text-link" href="/canvas-materials">
        Browse imported course material and deadlines
      </Link>
    </section>
  );
}

function ConflictReview({
  type,
  id,
  onSaved,
}: {
  type: string;
  id: string;
  onSaved: () => Promise<void>;
}) {
  const [details, setDetails] = useState<{
      incoming: Record<string, unknown>;
      source_hash: string;
      target: string | null;
      local: Record<string, unknown> | null;
      courses: { id: string; code: string; title: string; version: number }[];
    } | null>(null),
    [target, setTarget] = useState(""),
    [error, setError] = useState("");
  return (
    <span>
      <Button
        size="sm"
        variant="outline"
        onClick={async () => {
          try {
            const d = await call<NonNullable<typeof details>>(
              `/api/canvas/reconcile?type=${type}&id=${id}`,
            );
            setDetails(d);
            setTarget(d.target ?? "");
          } catch (e) {
            setError((e as Error).message);
          }
        }}
      >
        Review values
      </Button>
      {details && (
        <span style={{ display: "block" }}>
          {Object.entries(details.incoming).map(([k, v]) => (
            <span
              key={k}
              style={{ display: "block", overflowWrap: "anywhere" }}
            >
              {k}: Canvas {String(v ?? "Unknown")}
              {details.local
                ? ` · Life OS ${String(details.local[k] ?? "Unknown")}`
                : ""}
            </span>
          ))}
          {type === "course" && (
            <label>
              Match existing course
              <select
                value={target}
                onChange={(e) => setTarget(e.target.value)}
              >
                <option value="">Choose a course</option>
                {details.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} · {c.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          <Button
            size="sm"
            disabled={!target}
            onClick={async () => {
              if (
                !confirm(
                  "Use these Canvas fields? Existing notes, study progress and task completion will be preserved.",
                )
              )
                return;
              try {
                await call("/api/canvas/reconcile", {
                  method: "POST",
                  body: JSON.stringify({
                    type,
                    id,
                    target,
                    confirmed: true,
                    source_hash: details.source_hash,
                    expected_version:
                      type === "course"
                        ? details.courses.find((c) => c.id === target)?.version
                        : details.local?.version,
                  }),
                });
                setDetails(null);
                await onSaved();
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          >
            {type === "course" ? "Confirm course mapping" : "Use Canvas fields"}
          </Button>
        </span>
      )}
      {error && <span role="alert">{error}</span>}
    </span>
  );
}

/** Connected, Not connected or Action required: nothing else. */
function connectionLabel(state: Status) {
  if (!state.connected) return "Not connected";
  if (!state.connection?.enabled) return "Action required";
  if (state.warning === 0) return "Action required";
  return "Connected";
}

export function CanvasConnectionSettings({
  initialOpen = false,
}: {
  initialOpen?: boolean;
}) {
  const [open, setOpen] = useState(initialOpen);
  const [status, setStatus] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void call<Status>("/api/canvas/connection")
      .then((d) => {
        if (live) setStatus(connectionLabel(d));
      })
      .catch(() => {
        if (live) setStatus("Action required");
      });
    return () => {
      live = false;
    };
  }, []);
  return (
    <details
      id="canvas-connection"
      className="panel settings-panel"
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary className="connection-summary">
        <h2>SFU Canvas</h2>
        {status && (
          <span
            className={`connection-status ${status === "Connected" ? "ok" : status === "Not connected" ? "" : "warn"}`}
          >
            {status}
          </span>
        )}
      </summary>
      <p className="small muted">Courses, grades, deadlines and materials.</p>
      {open && <CanvasPanel embedded />}
    </details>
  );
}
