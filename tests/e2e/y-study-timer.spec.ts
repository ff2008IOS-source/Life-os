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
  // Exam 1 is written and marked; Exam 3 is coming up.
  for (const a of [
    {
      title: "Exam 1",
      due_date: "2026-10-09",
      earned_score: 40,
      maximum_score: 50,
    },
    { title: "Exam 3", due_date: "2099-12-04" },
  ])
    expect(
      (
        await post("/api/v1/assessments", {
          course_id: course.id,
          ...a,
        })
      ).ok(),
    ).toBeTruthy();
  const topic = (
    await (
      await post("/api/v1/study_topics", {
        course_id: course.id,
        title: "Chapter 7 money multiplier",
        mastery: "needs_review",
        notes: "Exam 3 scope",
      })
    ).json()
  ).data;
  const old = (
    await (
      await post("/api/v1/study_topics", {
        course_id: course.id,
        title: "Money supply definitions",
        mastery: "practicing",
        notes: "Exam 1 prep",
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
  // Exam 3 is the active context: earlier exams' topics wait behind a link.
  await expect(dialog.getByRole("radio", { name: /^Exam 3 · / })).toBeChecked();
  const results = dialog.getByRole("list", { name: "Matching topics" });
  await expect(results.getByText(topic.title)).toBeVisible();
  await expect(results.getByText(old.title)).toHaveCount(0);
  // Searching "money" ranks the Exam 3 topic above the Exam 1 one.
  await dialog.getByLabel("Search topics").fill("money");
  await expect(results.getByRole("button").first()).toContainText(topic.title);
  await expect(results.getByText(old.title)).toBeVisible();
  await results.getByRole("button", { name: new RegExp(topic.title) }).click();
  // A near-duplicate isn't added twice; a new topic is tied to Exam 3.
  await dialog.getByLabel("Search topics").fill("money multiplier chapter 7");
  await expect(dialog.getByText(/as a new topic/)).toHaveCount(0);
  await dialog.getByLabel("Search topics").fill("Fiscal multiplier");
  await dialog
    .getByRole("button", {
      name: /Add “Fiscal multiplier” as a new topic for Exam 3/,
    })
    .click();
  await dialog.getByLabel("Search topics").fill("");
  await dialog.screenshot({ path: "test-results/study-log-modal.png" });
  // Topics of the picked course can be rated; "Got it" checks one off.
  const rate = dialog.getByRole("radiogroup", {
    name: "How well you know Chapter 7 money multiplier",
  });
  await rate.getByRole("radio", { name: "Got it" }).click();
  await expect(rate.getByRole("radio", { name: "Got it" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await dialog
    .getByRole("button", { name: `Log to ${course.code} · Exam 3` })
    .click();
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
  expect(logged.topic_id).toBe(topic.id);
  expect(logged.topic_ids).toHaveLength(2);
  const exam3 = after.assessments.find(
    (a: { course_id: string; title: string }) =>
      a.course_id === course.id && a.title === "Exam 3",
  );
  expect(logged.assessment_id).toBe(exam3.id);
  expect(
    after.study_topics.find(
      (t: { title: string; course_id: string }) =>
        t.course_id === course.id && t.title === "Fiscal multiplier",
    ).assessment_id,
  ).toBe(exam3.id);
  expect(logged.actual_minutes).toBeGreaterThanOrEqual(1);
  expect(
    after.study_topics.find((t: { id: string }) => t.id === topic.id).mastery,
  ).toBe("mastered");
});
