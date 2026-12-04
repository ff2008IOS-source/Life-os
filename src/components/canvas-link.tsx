"use client";
import type { ReactNode } from "react";
import { canvasAssignmentUrl, openInCanvas } from "@/lib/canvas-link";

/**
 * A Canvas page that opens in the Canvas app on phones and tablets. Life OS
 * stays where it is: it never turns into the Canvas website.
 */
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
      className={["canvas-link", className].filter(Boolean).join(" ")}
      aria-label={label}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        e.stopPropagation();
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        openInCanvas(href);
      }}
    >
      {children}
    </a>
  );
}

/**
 * An assignment's name: opens it in Canvas when it came from Canvas,
 * otherwise plain text (or whatever `fallback` renders).
 */
export function AssignmentLink({
  assessment,
  className,
  children,
  fallback,
}: {
  assessment: object;
  className?: string;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const url = canvasAssignmentUrl(
    (assessment as { canvas_url?: unknown }).canvas_url,
  );
  if (!url) return <>{fallback ?? children}</>;
  return (
    <CanvasLink href={url} className={className}>
      {children}
    </CanvasLink>
  );
}

/**
 * A clickable assignment row: opens Canvas when the assignment came from
 * Canvas, otherwise does what it did before (`onClick`).
 */
export function AssignmentRow({
  assessment,
  className,
  onClick,
  children,
}: {
  assessment: object;
  className?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  const url = canvasAssignmentUrl(
    (assessment as { canvas_url?: unknown }).canvas_url,
  );
  if (url)
    return (
      <CanvasLink href={url} className={className}>
        {children}
      </CanvasLink>
    );
  return (
    <button type="button" className={className} onClick={onClick}>
      {children}
    </button>
  );
}
