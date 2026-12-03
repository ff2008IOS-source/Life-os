import { describe, expect, it } from "vitest";
import { timerNoticeText } from "@/lib/timer-notice";

describe("study timer notification", () => {
  it("says when the clock started, moved forward by pauses", () => {
    const n = timerNoticeText({
      started_at: "2026-12-03T22:00:00Z",
      paused_at: null,
      paused_ms: 10 * 60_000,
    });
    expect(n.title).toBe("Studying now");
    expect(n.body).toMatch(/since 3:10/);
  });
  it("shows minutes so far while paused", () => {
    expect(
      timerNoticeText({
        started_at: "2026-12-03T22:00:00Z",
        paused_at: "2026-12-03T22:45:00Z",
        paused_ms: 5 * 60_000,
      }).body,
    ).toBe("40 min so far. Open Life OS to resume or stop.");
  });
});
