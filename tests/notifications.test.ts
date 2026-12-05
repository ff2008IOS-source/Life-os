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

it("reminds about assignments two days and two hours ahead, never after they're done", () => {
  const exam = {
    id: "a1",
    title: "Problem set 6",
    code: "ECON 115",
    due_at: "2026-12-10T17:00:00Z",
    due_date: null,
  };
  const twoDays = assessmentReminder(exam, new Date("2026-12-08T18:00:00Z"));
  expect(twoDays?.title).toBe("Due in 2 days");
  expect(twoDays?.body).toBe("ECON 115 · Problem set 6");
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

it("reminds about exams the day before, the day of and two hours ahead, then stops", () => {
  const timed = {
    id: "e1",
    title: "Final exam",
    code: "ECON 115",
    due_at: "2026-12-10T17:00:00Z", // 9:00 AM Vancouver
    due_date: null,
  };
  expect(assessmentReminder(timed, new Date("2026-12-08T18:00:00Z"))).toBeNull();
  expect(
    assessmentReminder(timed, new Date("2026-12-09T18:00:00Z"))?.title,
  ).toBe("Exam tomorrow");
  expect(
    assessmentReminder(timed, new Date("2026-12-10T15:30:00Z"))?.title,
  ).toBe("Exam in under 2 hours");
  expect(assessmentReminder(timed, new Date("2026-12-10T17:30:00Z"))).toBeNull();
  // Date-only: "today" all day, never a made-up "2 hours", nothing after.
  const dated = { ...timed, id: "e3", title: "Exam 3", due_at: null, due_date: "2026-12-04" };
  expect(
    assessmentReminder(dated, new Date("2026-12-04T17:00:00Z"))?.title,
  ).toBe("Exam today");
  expect(assessmentReminder(dated, new Date("2026-12-05T06:30:00Z"))).toBeNull();
  expect(assessmentReminder(dated, new Date("2026-12-05T09:00:00Z"))).toBeNull();
  expect(
    assessmentReminder(
      { ...dated, owner_completed_at: "2026-12-04T20:00:00Z" },
      new Date("2026-12-04T21:00:00Z"),
    ),
  ).toBeNull();
  // Rescheduled: a fresh reminder for the new date.
  const a = assessmentReminder(dated, new Date("2026-12-03T17:00:00Z"));
  const b = assessmentReminder(
    { ...dated, due_date: "2026-12-05" },
    new Date("2026-12-04T17:00:00Z"),
  );
  expect(a?.title).toBe("Exam tomorrow");
  expect(b?.title).toBe("Exam tomorrow");
  expect(a?.deduplication_key).not.toBe(b?.deduplication_key);
});
