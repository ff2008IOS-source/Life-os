/**
 * Opening an assignment in the Canvas Student app instead of the website.
 *
 * The app answers the `canvas-courses://` scheme followed by the school's
 * Canvas address and the same path the website uses. Phones and tablets open
 * the app; Life OS itself never changes page. Computers (no Canvas app) get
 * the website in a new tab. Safari asks "Open in Canvas?" for every link of
 * this kind; a website can't turn that question off (the Canvas app only
 * takes over https links for Instructure's own sign-in addresses).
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
  // Hand the address to the app. Life OS stays on the same page: it never
  // navigates itself to the Canvas website, even if the app is slow to open
  // or Safari is still showing its "Open in Canvas?" question.
  window.location.assign(app);
}
