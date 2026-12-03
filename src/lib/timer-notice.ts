/**
 * The closest a web app gets to a Live Activity: while the study timer runs,
 * a quiet notification on this device says when you started (or that you're
 * paused). It's replaced in place, never stacked, and cleared when you stop.
 * Only shows where notifications are already allowed for Life OS.
 */
const TAG = "study-timer";

async function registration() {
  if (
    typeof window === "undefined" ||
    !("Notification" in window) ||
    Notification.permission !== "granted" ||
    !("serviceWorker" in navigator)
  )
    return null;
  return (await navigator.serviceWorker.getRegistration("/sw.js")) ?? null;
}

const time = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-CA", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Vancouver",
  });

export function timerNoticeText(t: {
  started_at: string;
  paused_at: string | null;
  paused_ms: number;
}) {
  if (t.paused_at) {
    const min = Math.max(
      0,
      Math.round(
        (Date.parse(t.paused_at) - Date.parse(t.started_at) - t.paused_ms) /
          60_000,
      ),
    );
    return {
      title: "Study timer paused",
      body: `${min} min so far. Open Life OS to resume or stop.`,
    };
  }
  // The clock started this long ago, minus pauses: "since" moves forward.
  const since = new Date(Date.parse(t.started_at) + t.paused_ms).toISOString();
  return {
    title: "Studying now",
    body: `Timer running since ${time(since)}. Open Life OS to pause or stop.`,
  };
}

export async function showTimerNotice(t: {
  started_at: string;
  paused_at: string | null;
  paused_ms: number;
}) {
  try {
    const reg = await registration();
    if (!reg) return;
    const { title, body } = timerNoticeText(t);
    await reg.showNotification(title, {
      body,
      tag: TAG,
      silent: true,
      requireInteraction: true,
      icon: "/icon-192.png",
      data: { url: "/" },
    });
  } catch {
    // A notification is a nicety; the timer works without it.
  }
}

export async function clearTimerNotice() {
  try {
    const reg = await registration();
    for (const n of (await reg?.getNotifications({ tag: TAG })) ?? [])
      n.close();
  } catch {}
}
