/**
 * Opening an assignment in the Canvas Student app instead of the website.
 *
 * The app answers the `canvas-courses://` scheme followed by the school's
 * Canvas address and the same path the website uses. Phones and tablets open
 * the app; Life OS itself never changes page. If the app doesn't open (not
 * installed, or the question was declined) a note offers the website in a
 * new tab. Computers (no Canvas app) get the website in a new tab. Safari asks "Open in Canvas?" for every link of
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
  let left = false;
  const away = () => (left = true);
  window.addEventListener("pagehide", away, { once: true });
  document.addEventListener("visibilitychange", away, { once: true });
  window.addEventListener("blur", away, { once: true });
  window.location.assign(app);
  // Still here a few seconds later (no app, or it was declined): offer the
  // website instead of leaving you with nothing.
  window.setTimeout(() => {
    window.removeEventListener("pagehide", away);
    document.removeEventListener("visibilitychange", away);
    window.removeEventListener("blur", away);
    if (!left && document.visibilityState === "visible")
      offerBrowser(webUrl);
  }, 2500);
}

/** A small note at the bottom: "Canvas didn't open · Open in browser". */
export function offerBrowser(webUrl: string) {
  document.querySelector(".canvas-fallback")?.remove();
  const note = document.createElement("div");
  note.className = "canvas-fallback";
  note.setAttribute("role", "status");
  const text = document.createElement("span");
  text.textContent = "Canvas app didn’t open.";
  const link = document.createElement("a");
  link.href = webUrl;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Open in browser";
  const close = document.createElement("button");
  close.type = "button";
  close.setAttribute("aria-label", "Dismiss");
  close.textContent = "×";
  const done = () => note.remove();
  link.addEventListener("click", () => setTimeout(done, 0));
  close.addEventListener("click", done);
  note.append(text, link, close);
  document.body.append(note);
  window.setTimeout(done, 12000);
}
