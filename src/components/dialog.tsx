"use client";
import { useEffect, useRef } from "react";
import { Dialog } from "radix-ui";
import { X } from "lucide-react";
import { Button } from "./ui/button";
import { onSuccessfulSave, snapshot } from "@/lib/unsaved-guard";
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  drawer = false,
  guard = true,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  children: React.ReactNode;
  drawer?: boolean;
  /**
   * Ask before closing (Esc, tapping outside, ✕) while something typed or
   * changed in it isn't saved. Only a save the server accepts, or choosing
   * Discard, clears it; other buttons and failed saves don't.
   */
  guard?: boolean;
}) {
  // The values when you first reached for a control (or after the last
  // successful save); null means nothing unsaved. See unsaved-guard.ts.
  const content = useRef<HTMLDivElement>(null);
  const baseline = useRef<string | null>(null);
  useEffect(() => {
    if (!open) return;
    baseline.current = null;
    // A save the server accepted: what's on screen is now saved.
    return onSuccessfulSave(() => {
      baseline.current = null;
    });
  }, [open]);
  const dirty = () =>
    baseline.current !== null && snapshot(content.current) !== baseline.current;
  const change = (next: boolean) => {
    if (
      !next &&
      guard &&
      dirty() &&
      !window.confirm("Discard your changes? They haven’t been saved.")
    )
      return;
    onOpenChange(next);
  };
  // About to change something: remember how it looked before. Taken on the
  // first press, key or text input in a control, not on focus: a dialog
  // focuses its first field while it's still filling in its own defaults.
  const reach = (target: EventTarget | null) => {
    const t = target as HTMLElement | null;
    if (!t?.closest || baseline.current !== null) return;
    if (t.closest("[data-no-guard]")) return;
    if (t.closest("input, textarea, select, [contenteditable='true'], label"))
      baseline.current = snapshot(content.current);
  };
  // beforeinput covers paste, autofill and dictation (no key press).
  const attach = (el: HTMLDivElement | null) => {
    content.current = el;
    if (!el) return;
    const onBeforeInput = (e: Event) => reach(e.target);
    el.addEventListener("beforeinput", onBeforeInput, true);
    return () => el.removeEventListener("beforeinput", onBeforeInput, true);
  };
  return (
    <Dialog.Root open={open} onOpenChange={change}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content
          ref={attach}
          className={`dialog-content ${drawer ? "drawer" : ""}`}
          onPointerDownCapture={(e) => reach(e.target)}
          onKeyDownCapture={(e) => reach(e.target)}
        >
          <Dialog.Title className="dialog-title">{title}</Dialog.Title>
          <Dialog.Description className="dialog-description">
            {description}
          </Dialog.Description>
          <Dialog.Close asChild>
            <Button
              variant="ghost"
              size="icon"
              className="dialog-close"
              aria-label="Close dialog"
            >
              <X size={18} />
            </Button>
          </Dialog.Close>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
