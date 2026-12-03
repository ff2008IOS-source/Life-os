"use client";
import { useEffect, useState, useCallback } from "react";
import { Button } from "./ui/button";
import { calendarRequest } from "./use-calendar";
import { NOTIFICATION_CATEGORIES } from "@/lib/notification-rules";
import { QuietDial } from "./settings-visuals";

const CATEGORY_LABEL: Record<string, string> = {
  deadlines: "Deadlines",
  integration: "Connection problems",
  weekly_review: "Weekly review",
  conflicts: "Calendar conflicts",
};
type Preference = {
  category: string;
  in_app_enabled: boolean;
  push_enabled: boolean;
  quiet_start: string | null;
  quiet_end: string | null;
};
type Data = {
  notifications: {
    id: string;
    title: string;
    body: string;
    acknowledged_at: string | null;
  }[];
  preferences: Preference[];
  device_count: number;
  push_public_key: string | null;
};
export function NotificationsPanel({
  historyOnly = false,
}: { historyOnly?: boolean } = {}) {
  const [limit, setLimit] = useState(8);
  const [data, setData] = useState<Data | null>(null),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const reload = useCallback(
    async () => setData(await calendarRequest<Data>("/api/v1/notifications")),
    [],
  );
  useEffect(() => {
    let live = true;
    void calendarRequest<Data>("/api/v1/notifications")
      .then((d) => {
        if (live) setData(d);
      })
      .catch((e) => {
        if (live) setMessage(e.message);
      });
    return () => {
      live = false;
    };
  }, []);
  const prefs: Preference[] = NOTIFICATION_CATEGORIES.map(
    (category) =>
      data?.preferences.find((p) => p.category === category) ?? {
        category,
        in_app_enabled: true,
        push_enabled: false,
        quiet_start: "22:00:00",
        quiet_end: "08:00:00",
      },
  );
  const pairs = [
    ...new Set(
      prefs.map((p) =>
        p.quiet_start && p.quiet_end
          ? `${p.quiet_start.slice(0, 5)}-${p.quiet_end.slice(0, 5)}`
          : "",
      ),
    ),
  ];
  const mixed = pairs.length > 1;
  const top = pairs[0];
  const quiet = top
    ? { start: top.split("-")[0], end: top.split("-")[1] }
    : null;
  async function act(work: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try {
      await work();
      await reload();
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "Notification request failed.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function post(body: unknown) {
    return calendarRequest("/api/v1/notifications", {
      method: "POST",
      body: JSON.stringify(body),
    });
  }
  /**
   * Connect this device for push, and turn push on for deadlines and the
   * weekly review if no category has it yet, so it works in one tap.
   */
  async function enablePush() {
    if (!("serviceWorker" in navigator) || !("PushManager" in window))
      throw Error(
        "On iPhone or iPad: tap Share → Add to Home Screen, open Life OS from its new icon, then tap this again.",
      );
    const permission = await Notification.requestPermission();
    if (permission !== "granted")
      throw Error(
        "Notifications are blocked for Life OS. Allow them in your device settings, then try again.",
      );
    await navigator.serviceWorker.register("/sw.js");
    const registration = await navigator.serviceWorker.ready;
    const key = data!.push_public_key!.replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(key), (c) => c.charCodeAt(0));
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: bytes,
    });
    await post({ action: "subscribe", subscription: subscription.toJSON() });
    if (!prefs.some((p) => p.push_enabled))
      for (const p of prefs.filter((p) =>
        ["deadlines", "weekly_review"].includes(p.category),
      ))
        await post({
          action: "preferences",
          category: p.category,
          in_app_enabled: p.in_app_enabled,
          push_enabled: true,
          quiet_start: p.quiet_start,
          quiet_end: p.quiet_end,
        });
    setMessage(
      "This device will now get Life OS notifications. Send a test to check.",
    );
  }
  return (
    <div className="stack">
      {!historyOnly && (
        <section className="panel settings-panel">
          <div className="academic-toolbar">
            <h2>{historyOnly ? "Earlier updates" : "Notifications"}</h2>
            {!historyOnly && (
              <>
                <Button
                  size="sm"
                  disabled={busy}
                  onClick={() =>
                    void act(async () => {
                      await post({ action: "refresh" });
                    })
                  }
                >
                  Check reminders
                </Button>{" "}
              </>
            )}
          </div>
          {!historyOnly && (
            <>
              <p className="muted small">
                Deadline reminders, integration issues, conflicts and weekly
                reviews. Device notifications show a private summary. Delivery
                depends on your device and network.
              </p>
              <QuietDial
                start={quiet?.start ?? null}
                end={quiet?.end ?? null}
              />
              <form
                className="st-quiet-form"
                key={`${quiet?.start}-${quiet?.end}`}
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  const start = String(f.get("quiet_start") || "") || null;
                  const end = String(f.get("quiet_end") || "") || null;
                  void act(async () => {
                    for (const p of prefs)
                      await post({
                        action: "preferences",
                        category: p.category,
                        in_app_enabled: p.in_app_enabled,
                        push_enabled: p.push_enabled,
                        quiet_start: start,
                        quiet_end: end,
                      });
                  });
                }}
              >
                <label>
                  Quiet from
                  <input
                    name="quiet_start"
                    type="time"
                    defaultValue={quiet?.start ?? ""}
                  />
                </label>
                <label>
                  Until
                  <input
                    name="quiet_end"
                    type="time"
                    defaultValue={quiet?.end ?? ""}
                  />
                </label>
                <Button size="sm" variant="outline" disabled={busy || !data}>
                  Save quiet hours
                </Button>
                {mixed && (
                  <span className="small muted">
                    Some reminders had their own quiet hours; saving sets one
                    set for all.
                  </span>
                )}
              </form>
              <div className="st-matrix">
                <table>
                  <caption className="sr-only">
                    Where each reminder reaches you
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Reminder</th>
                      <th scope="col">In app</th>
                      <th scope="col">Push</th>
                    </tr>
                  </thead>
                  <tbody>
                    {prefs.map((p) => (
                      <tr key={p.category}>
                        <th scope="row">
                          {CATEGORY_LABEL[p.category] ?? p.category}
                        </th>
                        {(["in_app_enabled", "push_enabled"] as const).map(
                          (k) => (
                            <td key={k}>
                              <label className="st-switch">
                                <input
                                  type="checkbox"
                                  role="switch"
                                  checked={p[k]}
                                  disabled={busy || !data}
                                  aria-label={`${CATEGORY_LABEL[p.category] ?? p.category}: ${k === "push_enabled" ? "push" : "in app"}`}
                                  onChange={(e) =>
                                    void act(async () => {
                                      await post({
                                        action: "preferences",
                                        category: p.category,
                                        in_app_enabled: p.in_app_enabled,
                                        push_enabled: p.push_enabled,
                                        quiet_start: p.quiet_start,
                                        quiet_end: p.quiet_end,
                                        [k]: e.target.checked,
                                      });
                                    })
                                  }
                                />
                                <span aria-hidden />
                              </label>
                            </td>
                          ),
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="push-cta">
                <div>
                  <b>Notifications on your phone</b>
                  <p className="small muted">
                    {data?.device_count
                      ? `${data.device_count} device${data.device_count === 1 ? "" : "s"} connected.`
                      : "No device connected yet."}{" "}
                    On iPhone, add Life OS to your Home Screen first (Share →
                    Add to Home Screen) and open it from that icon.
                  </p>
                </div>
                <Button
                  disabled={busy || !data?.push_public_key}
                  onClick={() => void act(enablePush)}
                >
                  Turn on for this device
                </Button>
              </div>
              <details>
                <summary className="text-link">Devices and test</summary>
                <div className="career-import-actions">
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() =>
                      void act(async () => {
                        const r = (await post({ action: "test" })) as {
                          sent: number;
                        };
                        setMessage(
                          r.sent
                            ? "Test sent to your push provider. Check the device."
                            : "Test added in app. Enable integration push and connect a device to test delivery.",
                        );
                      })
                    }
                  >
                    Send test
                  </Button>
                  <Button
                    variant="ghost"
                    disabled={busy}
                    onClick={() =>
                      void act(async () => {
                        if (!("serviceWorker" in navigator)) return;
                        const r =
                          await navigator.serviceWorker.getRegistration(
                            "/sw.js",
                          );
                        const s = await r?.pushManager.getSubscription();
                        if (s) {
                          await post({
                            action: "unsubscribe",
                            endpoint: s.endpoint,
                          });
                          await s.unsubscribe();
                        }
                        setMessage("Push disabled on this device.");
                      })
                    }
                  >
                    Disable this device
                  </Button>
                </div>
                <p className="form-hint">
                  {data?.device_count ?? 0} connected devices. Quiet hours use
                  Vancouver time. Add Life OS to your iPad Home Screen before
                  enabling push.
                </p>
              </details>
            </>
          )}
          {message && (
            <p role="status" className="form-hint">
              {message}
            </p>
          )}
        </section>
      )}
      {historyOnly && message && <p role="alert">{message}</p>}
      <section className="panel settings-panel">
        <h2>Recent updates</h2>
        {data?.notifications.slice(0, limit).map((n) => (
          <div className="setting-line" key={n.id}>
            <div>
              <strong>{n.title}</strong>
              <p>{n.body}</p>
            </div>
            {!n.acknowledged_at && (
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() =>
                  void act(async () => {
                    await post({ action: "acknowledge", id: n.id });
                  })
                }
              >
                Mark read
              </Button>
            )}
          </div>
        ))}
        {data && data.notifications.length > limit && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLimit((n) => n + 8)}
          >
            Show more updates
          </Button>
        )}
        {!data && !message && <p role="status">Loading earlier updates…</p>}
        {data && !data.notifications.length && (
          <p className="muted small">No reminders yet.</p>
        )}
      </section>
    </div>
  );
}
