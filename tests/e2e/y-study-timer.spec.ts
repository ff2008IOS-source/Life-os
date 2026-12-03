import { test, expect } from "./fixtures";
test.use({ calendarReady: true });

test("study timer starts, pauses, follows the account and logs to the course named in the notes", async ({
  page,
}) => {
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill("beta@example.invalid");
  await page.getByLabel("Password", { exact: true }).fill("test-password-only");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Today", exact: true }),
  ).toBeVisible();
  const initialize = page.getByRole("button", { name: /Set up my space/ });
  if (await initialize.count()) {
    await initialize.click();
    await expect(initialize).toHaveCount(0);
  }
  const post = (path: string, data: unknown) =>
    page.request.post(path, {
      data,
      headers: { Origin: "http://127.0.0.1:3000" },
    });
  const term = await (
    await post("/api/v1/academic_terms", { name: "[TEST] Timer term" })
  ).json();
  const course = (
    await (
      await post("/api/v1/courses", {
        term_id: term.data.id,
        code: "TIMR 210",
        title: "Timer Studies",
      })
    ).json()
  ).data;
  const topic = (
    await (
      await post("/api/v1/study_topics", {
        course_id: course.id,
        title: "Chapter 7 money multiplier",
        mastery: "needs_review",
      })
    ).json()
  ).data;
  const academics = await (await page.request.get("/api/v1/academics")).json();
  const before = academics.study_sessions.length;

  await page.getByRole("button", { name: "Study", exact: true }).click();
  const timer = page.getByRole("group", { name: "Study timer" });
  await expect(timer).toBeVisible();
  await page.getByRole("button", { name: "Pause study timer" }).click();
  await expect(
    page.getByRole("button", { name: "Resume study timer" }),
  ).toBeVisible();
  // The running timer is saved to the account, so a reload keeps it.
  await expect
    .poll(
      async () =>
        (await (await page.request.get("/api/v1/workspace")).json()).profile
          .ui_preferences?.study_timer?.paused_at,
    )
    .toBeTruthy();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Resume study timer" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Resume study timer" }).click();
  await page.getByRole("button", { name: "Stop and log study time" }).click();

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog
    .getByLabel("What did you study?")
    .fill(`${course.code} practice questions and flashcards`);
  await expect(dialog.getByRole("radio", { name: course.code })).toBeChecked();
  await expect(dialog.getByText(/picked from/)).toBeVisible();
  // Topics of the picked course can be rated; "Got it" checks one off.
  const rate = dialog.getByRole("radiogroup", {
    name: "How well you know Chapter 7 money multiplier",
  });
  await rate.getByRole("radio", { name: "Got it" }).click();
  await expect(rate.getByRole("radio", { name: "Got it" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await dialog.getByRole("button", { name: `Log to ${course.code}` }).click();
  await expect(dialog).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Study", exact: true }),
  ).toBeVisible();
  const after = await (await page.request.get("/api/v1/academics")).json();
  expect(after.study_sessions.length).toBe(before + 1);
  const logged = after.study_sessions.find((s: { notes: string }) =>
    s.notes.includes("practice questions and flashcards"),
  );
  expect(logged.course_id).toBe(course.id);
  expect(logged.actual_minutes).toBeGreaterThanOrEqual(1);
  expect(
    after.study_topics.find((t: { id: string }) => t.id === topic.id).mastery,
  ).toBe("mastered");
});
