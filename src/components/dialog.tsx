"use client";
import { useEffect, useRef } from "react";
import { Dialog } from "radix-ui";
import { X } from "lucide-react";
import { Button } from "./ui/button";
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
   * Ask before closing (Esc, tapping outside, ✕) once something was typed
   * or changed in it, so a stray tap can't throw away unsaved work. Saving
   * closes the dialog directly and never asks.
   */
  guard?: boolean;
}) {
  const touched = useRef(false);
  useEffect(() => {
    if (open) touched.current = false;
  }, [open]);
  const change = (next: boolean) => {
    if (
      !next &&
      guard &&
      touched.current &&
      !window.confirm("Discard your changes? They haven’t been saved.")
    )
      return;
    onOpenChange(next);
  };
  const mark = (e: React.SyntheticEvent) => {
    const t = e.target as HTMLElement;
    if (t.closest("[data-no-guard]")) return;
    touched.current = true;
  };
  // Saving or running an action inside the dialog deals with what was typed,
  // so closing afterwards doesn't ask. Only typing that was left alone does.
  const handled = (e: React.SyntheticEvent) => {
    const b = (e.target as HTMLElement).closest("button");
    if (b && !b.closest(".dialog-close")) touched.current = false;
  };
  return (
    <Dialog.Root open={open} onOpenChange={change}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content
          className={`dialog-content ${drawer ? "drawer" : ""}`}
          onInputCapture={mark}
          onChangeCapture={mark}
          onClickCapture={handled}
          onSubmitCapture={() => (touched.current = false)}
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
