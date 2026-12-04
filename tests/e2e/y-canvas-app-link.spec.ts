import { test, expect } from "./fixtures";
test.use({
  userAgent:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
});

test("clicking a Canvas assignment opens the Canvas app, with the website as fallback", async ({
  page,
}) => {
  await page.goto("/login");
  await page
    .getByRole("textbox", { name: "Email", exact: true })
    .fill("beta@example.invalid");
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
  const stamp = Date.now();
  const term = await (
    await post("/api/v1/academic_terms", { name: `[TEST] Link term ${stamp}` })
  ).json();
  const course = await (
    await post("/api/v1/courses", {
      term_id: term.data.id,
      code: "TEST 917",
      title: "[TEST] Canvas link course",
    })
  ).json();
  const title = `[TEST] Canvas problem set ${stamp}`;
  const due = new Date(Date.now() + 2 * 86400000).toISOString();
  const synced = await (
    await post("/api/v1/assessments", {
      course_id: course.data.id,
      title,
      due_at: due,
    })
  ).json();
  const manual = `[TEST] Syllabus-only quiz ${stamp}`;
  await post("/api/v1/assessments", {
    course_id: course.data.id,
    title: manual,
    due_at: due,
  });
  expect(
    (
      await page.request.post(
        "http://127.0.0.1:54329/__fixtures/canvas-assignment-link",
        { data: { assessment_id: synced.data.id } },
      )
    ).status(),
  ).toBe(200);
  const web = "https://canvas.sfu.ca/courses/998/assignments/998001";
  // No Canvas app in the test browser: the website is the fallback.
  await page.route("https://canvas.sfu.ca/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "<h1>Canvas web</h1>" }),
  );
  const tried: string[] = [];
  page.on("request", (r) => tried.push(r.url()));
  page.on("requestfailed", (r) => tried.push(r.url()));

  // School: the title of a synced assignment opens Canvas; details stay here.
  await page.goto(`/areas/academics?course=${course.data.id}&view=assessments`);
  const link = page.getByRole("link", { name: title, exact: true });
  await expect(link).toHaveAttribute("href", web);
  await expect(
    page.getByRole("button", { name: `Details for ${title}` }),
  ).toBeVisible();
  // A record that never came from Canvas still opens its details here.
  await expect(page.getByRole("link", { name: manual })).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: manual, exact: true }),
  ).toBeVisible();
  await link.click();
  await page.waitForURL(web, { timeout: 10000 });
  // The app is tried first; the website only after it didn't open.
  const app = "canvas-courses://canvas.sfu.ca/courses/998/assignments/998001";
  expect(tried.indexOf(app)).toBeGreaterThanOrEqual(0);
  expect(tried.indexOf(app)).toBeLessThan(tried.indexOf(web));
  await expect(page.getByRole("heading", { name: "Canvas web" })).toBeVisible();

  // Today: the due list sends the same assignment to Canvas.
  await page.goto("/");
  const due7 = page.locator(".td-due").getByRole("link", { name: title });
  await expect(due7).toHaveAttribute("href", web);
  // When its "days until" countdown shows (no nearer exam), it goes to Canvas too.
  const countdown = page
    .locator(".headline-numbers")
    .getByRole("link", { name: title });
  if (await countdown.count())
    await expect(countdown).toHaveAttribute("href", web);
});
