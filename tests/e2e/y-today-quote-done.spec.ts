import { test, expect } from "./fixtures";
test.use({ calendarReady: true });

test("Today opens with a quote, and coursework with nothing to submit can be marked done and undone", async ({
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
  const quote = page.getByRole("figure", { name: "Quote of the day" });
  await expect(quote.locator("blockquote")).not.toBeEmpty();
  await expect(quote.locator("figcaption b")).not.toBeEmpty();

  const post = (path: string, data: unknown) =>
    page.request.post(path, {
      data,
      headers: { Origin: "http://127.0.0.1:3000" },
    });
  const term = await (
    await post("/api/v1/academic_terms", { name: "[TEST] Done term" })
  ).json();
  const course = (
    await (
      await post("/api/v1/courses", {
        term_id: term.data.id,
        code: "DONE 101",
        title: "Done Studies",
      })
    ).json()
  ).data;
  const assessment = (
    await (
      await post("/api/v1/assessments", {
        course_id: course.id,
        title: "Research Participation",
        submission_state: "not_submitted",
      })
    ).json()
  ).data;
  const state = async () =>
    (
      (await (await page.request.get("/api/v1/academics")).json())
        .assessments as { id: string; submission_state: string }[]
    ).find((a) => a.id === assessment.id)?.submission_state;

  expect(
    (
      await post("/api/v1/academics/complete", {
        assessment_id: assessment.id,
        done: true,
      })
    ).ok(),
  ).toBe(true);
  expect(await state()).toBe("completed");
  await post("/api/v1/academics/complete", {
    assessment_id: assessment.id,
    done: false,
  });
  expect(await state()).toBe("not_submitted");
});
