import { test, expect } from "./fixtures";
test.use({ calendarReady: true });

test("the study log shows sessions as a clock, course bars, heat map and list", async ({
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
    await post("/api/v1/academic_terms", { name: "[TEST] Log term" })
  ).json();
  const course = (
    await (
      await post("/api/v1/courses", {
        term_id: term.data.id,
        code: "LOGS 101",
        title: "Logging",
      })
    ).json()
  ).data;
  const now = Date.now();
  for (const [hoursAgo, minutes] of [
    [2, 50],
    [26, 35],
    [50, 80],
  ]) {
    const start = new Date(now - hoursAgo * 3_600_000);
    const r = await post("/api/v1/study_sessions", {
      course_id: course.id,
      topic_id: null,
      task_id: null,
      start_at: start.toISOString(),
      end_at: new Date(start.getTime() + minutes * 60_000).toISOString(),
      actual_minutes: minutes,
      notes: "[TEST] practice set",
    });
    expect(r.ok()).toBeTruthy();
  }

  await page.goto("/study");
  await expect(
    page.getByText("Study log", { exact: true }).first(),
  ).toBeVisible();
  await expect(
    page.getByRole("img", { name: /timed sessions on a 24-hour clock/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("grid", { name: "Minutes studied per day" }),
  ).toBeVisible();
  const list = page.getByRole("region", { name: "All sessions" });
  await expect(list.getByText("LOGS 101").first()).toBeVisible();
  await expect(list.getByText("[TEST] practice set").first()).toBeVisible();
  await expect(page.getByText(/day streak/)).toBeVisible();
  await page.screenshot({
    path: "test-results/study-log.png",
    fullPage: true,
    animations: "disabled",
  });
});
