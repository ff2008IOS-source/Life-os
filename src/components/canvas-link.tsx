"use client";
import type { ReactNode } from "react";
import { openInCanvas } from "@/lib/canvas-link";

/** A link to a Canvas page that opens the Canvas app on phones and tablets. */
export function CanvasLink({
  href,
  className,
  children,
  label,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  label?: string;
}) {
  return (
    <a
      href={href}
      className={className}
      aria-label={label}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        openInCanvas(href);
      }}
    >
      {children}
    </a>
  );
}
