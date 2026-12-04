import { describe, it, expect } from "vitest";
import {
  quietNow,
  assessmentReminder,
  deadlineReminder,
  validPushEndpoint,
} from "../src/lib/notification-rules";
describe("notification delivery boundaries", () => {
  it("respects overnight quiet hours in Vancouver across DST", () => {
    expect(
      quietNow(new Date("2026-11-02T07:30:00Z"), "22:00:00", "08:00:00"),
    ).toBe(true);
    expect(
      quietNow(new Date("2026-11-02T20:30:00Z"), "22:00:00", "08:00:00"),
    ).toBe(false);
  });
  it("deduplicates reminder windows and preserves date-only end-of-day deadlines", () => {
    const task = {
      id: "t",
      title: "Task",
      due_at: null,
      due_date: "2026-11-06",
    };
    const first = deadlineReminder(task, new Date("2026-11-06T19:00Z"));
    expect(first?.deduplication_key).toContain("tomorrow");
    expect(
      deadlineReminder(task, new Date("2026-11-06T20:00Z"))?.deduplication_key,
    ).toBe(first?.deduplication_key);
    expect(
      deadlineReminder(task, new Date("2026-11-07T06:00Z"))?.deduplication_key,
    ).toContain("two_hours");
    expect(
      deadlineReminder(task, new Date("2026-11-07T09:00Z"))?.deduplication_key,
    ).toContain("overdue");
  });
  it("rejects arbitrary, local and credential-bearing push endpoints", () => {
    for (const u of [
      "http://fcm.googleapis.com/send/a",
      "https://127.0.0.1/push",
      "https://example.com/anything",
      "https://fcm.googleapis.com:444/send/x",
      "https://u:p@web.push.apple.com/a",
      "https://web.push.apple.com.evil.invalid/a",
    ])
      expect(validPushEndpoint(u)).toBe(false);
    expect(validPushEndpoint("https://web.push.apple.com/abc")).toBe(true);
  });
});

it("reminds about exams and assignments two days and two hours ahead, never after they're done", () => {
  const exam = {
    id: "a1",
    title: "Final exam",
    code: "ECON 115",
    due_at: "2026-12-10T17:00:00Z",
    due_date: null,
  };
  const twoDays = assessmentReminder(exam, new Date("2026-12-08T18:00:00Z"));
  expect(twoDays?.title).toBe("Due in 2 days");
  expect(twoDays?.body).toBe("ECON 115 · Final exam");
  const soon = assessmentReminder(exam, new Date("2026-12-10T15:30:00Z"));
  expect(soon?.title).toBe("Due in under 2 hours");
  expect(soon?.deduplication_key).not.toBe(twoDays?.deduplication_key);
  // Too far out, already past, marked, handed in, ticked done or dropped.
  expect(assessmentReminder(exam, new Date("2026-12-07T12:00:00Z"))).toBeNull();
  expect(assessmentReminder(exam, new Date("2026-12-10T18:00:00Z"))).toBeNull();
  const near = new Date("2026-12-09T18:00:00Z");
  expect(assessmentReminder({ ...exam, earned_score: 40 }, near)).toBeNull();
  expect(
    assessmentReminder({ ...exam, submission_state: "submitted" }, near),
  ).toBeNull();
  expect(
    assessmentReminder(
      { ...exam, owner_completed_at: "2026-12-09T01:00:00Z" },
      near,
    ),
  ).toBeNull();
  expect(assessmentReminder({ ...exam, dropped: true }, near)).toBeNull();
});
