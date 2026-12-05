/**
 * "Did anything in this dialog change since it was last saved?"
 *
 * A dialog's state is its form controls' values. The guard takes a snapshot
 * the first time you reach for a control (so values the dialog loads itself
 * don't count), compares against it, and takes a new one only when a save
 * actually succeeds: a request that changes data (not GET) answered with
 * 2xx while the dialog is open. Clicking an unrelated button, or a save the
 * server rejects, leaves your unsaved changes guarded.
 */

/** Every control's value in order, skipping anything under [data-no-guard]. */
export function snapshot(root: ParentNode | null): string {
  if (!root) return "";
  const out: string[] = [];
  root
    .querySelectorAll<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >("input, textarea, select")
    .forEach((el) => {
      if (el.closest("[data-no-guard]")) return;
      if (el instanceof HTMLInputElement) {
        if (["button", "submit", "reset", "hidden", "file"].includes(el.type))
          return;
        if (el.type === "checkbox" || el.type === "radio") {
          out.push(`${el.name || el.id}:${el.checked}`);
          return;
        }
      }
      out.push(`${el.name || el.id}=${el.value}`);
    });
  // Rich text editors (contenteditable) count too.
  root
    .querySelectorAll<HTMLElement>("[contenteditable='true']")
    .forEach((el) => {
      if (!el.closest("[data-no-guard]")) out.push(`ce=${el.innerText}`);
    });
  return out.join("\u0000");
}

type Listener = () => void;
const listeners = new Set<Listener>();
let installed = false;

/** True for a request that saves something (not a read). */
export function isSaveRequest(input: RequestInfo | URL, init?: RequestInit) {
  const method = (
    init?.method ??
    (typeof input === "object" && "method" in input ? input.method : "GET")
  ).toUpperCase();
  return method !== "GET" && method !== "HEAD";
}

/**
 * Calls `onSaved` whenever a saving request succeeds while it's subscribed.
 * Installs one fetch wrapper for the page, shared by every open dialog.
 */
export function onSuccessfulSave(onSaved: Listener) {
  if (typeof window === "undefined") return () => {};
  if (!installed) {
    installed = true;
    const original = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const res = await original(input, init);
      if (res.ok && listeners.size && isSaveRequest(input, init))
        // After the caller has applied the response (it may reset fields).
        setTimeout(() => listeners.forEach((l) => l()), 0);
      return res;
    };
  }
  listeners.add(onSaved);
  return () => {
    listeners.delete(onSaved);
  };
}
