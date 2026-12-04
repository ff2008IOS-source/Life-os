/**
 * Opening an assignment in the Canvas Student app instead of the website.
 *
 * The app answers the `canvas-courses://` scheme followed by the school's
 * Canvas address and the same path the website uses. Phones and tablets try
 * the app first; if it isn't installed the page is still showing a moment
 * later, so the website opens instead. Computers (no Canvas app) get the
 * website in a new tab.
 */
const CANVAS_HOST = "canvas.sfu.ca";
const ASSIGNMENT =
  /^https:\/\/canvas\.sfu\.ca\/courses\/\d+\/assignments\/\d+$/;

/** A Canvas assignment page address, or null if it isn't one. */
export function canvasAssignmentUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const url = value.trim().split(/[?#]/)[0];
  return ASSIGNMENT.test(url) ? url : null;
}

/** The Canvas Student app address for a Canvas page. */
export function canvasAppUrl(webUrl: string): string | null {
  try {
    const u = new URL(webUrl);
    if (u.protocol !== "https:" || u.hostname !== CANVAS_HOST) return null;
    return `canvas-courses://${CANVAS_HOST}${u.pathname}`;
  } catch {
    return null;
  }
}

/** iPhone, iPad (which reports itself as a Mac with touch) or Android. */
export function hasCanvasApp(
  nav: { userAgent: string; maxTouchPoints?: number } = navigator,
) {
  const ua = nav.userAgent;
  return (
    /iPhone|iPad|iPod|Android/i.test(ua) ||
    (/Macintosh/.test(ua) && (nav.maxTouchPoints ?? 0) > 1)
  );
}

/** Open a Canvas page in the app on phones and tablets, else the website. */
export function openInCanvas(webUrl: string) {
  const app = canvasAppUrl(webUrl);
  if (!app || !hasCanvasApp()) {
    window.open(webUrl, "_blank", "noopener");
    return;
  }
  let left = false;
  const away = () => {
    if (document.visibilityState === "hidden") left = true;
  };
  document.addEventListener("visibilitychange", away);
  window.addEventListener("pagehide", away);
  window.setTimeout(() => {
    document.removeEventListener("visibilitychange", away);
    window.removeEventListener("pagehide", away);
    // Still here: the app isn't installed, so use the website.
    if (!left && document.visibilityState === "visible")
      window.location.href = webUrl;
  }, 1500);
  window.location.href = app;
}
