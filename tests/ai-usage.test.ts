import { describe, expect, it } from "vitest";
import { aiUsage } from "@/lib/ai/usage";

describe("AI usage", () => {
  it("counts requests per Vancouver day and per feature", () => {
    const now = new Date("2026-12-03T20:00:00Z"); // 12:00 in Vancouver
    const u = aiUsage(
      [
        {
          called_at: "2026-12-03T19:00:00Z",
          feature: "people_research",
          provider: "gemini",
          ok: true,
        },
        {
          called_at: "2026-12-03T09:00:00Z",
          feature: "people_chat",
          provider: "gemini",
          ok: false,
        }, // Dec 3 in Vancouver
        {
          called_at: "2026-12-03T03:00:00Z",
          feature: "study_topics",
          provider: "groq",
          ok: true,
        }, // Dec 2 in Vancouver
        {
          called_at: "2026-11-01T07:00:00Z",
          feature: "ask",
          provider: "groq",
          ok: true,
        }, // outside 14 days
      ],
      now,
    );
    expect(u.today).toBe(2);
    expect(u.days).toHaveLength(14);
    expect(u.days.at(-1)).toEqual({ day: "2026-12-03", gemini: 2, groq: 0 });
    expect(u.days.at(-2)).toEqual({ day: "2026-12-02", gemini: 0, groq: 1 });
    expect(u.features.find((f) => f.feature === "people_chat")).toMatchObject({
      today: 1,
      total: 1,
      failed: 1,
    });
    expect(u.features.some((f) => f.feature === "ask")).toBe(false);
  });
});
