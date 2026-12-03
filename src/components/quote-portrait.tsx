"use client";
import { useState } from "react";

/** A face for the day's quote, or the person's initials if there's no photo. */
export function QuotePortrait({ name }: { name: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  const initials = name
    .replace(/^(The|King|Queen|Pope|Madam)\s+/i, "")
    .split(/\s+/)
    .filter((w) => /^[A-ZÀ-ɏ]/.test(w))
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
  return failed === name ? (
    <span className="td-quote-face td-quote-initials" aria-hidden>
      {initials}
    </span>
  ) : (
    // eslint-disable-next-line @next/next/no-img-element -- served by our own route, already sized
    <img
      key={name}
      className="td-quote-face"
      src={`/api/v1/portrait?name=${encodeURIComponent(name)}`}
      alt={`Portrait of ${name}`}
      title={`${name} · photo from Wikipedia`}
      width={64}
      height={64}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(name)}
    />
  );
}
