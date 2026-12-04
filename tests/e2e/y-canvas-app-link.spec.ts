import { test, expect } from "./fixtures";
test.use({
  userAgent:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
});

test("clicking any Canvas assignment opens the Canvas app and Life OS stays put", async ({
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
  // Life OS must never load the Canvas website itself.
  let webLoaded = false;
  await page.route("https://canvas.sfu.ca/**", (route) => {
    webLoaded = true;
    return route.abort();
  });
  const tried: string[] = [];
  page.on("request", (r) => tried.push(r.url()));
  page.on("requestfailed", (r) => tried.push(r.url()));
  const app = "canvas-courses://canvas.sfu.ca/courses/998/assignments/998001";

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
  // No underline: it reads as the assignment's name, not a web link.
  expect(
    await link.evaluate((el) => getComputedStyle(el).textDecorationLine),
  ).toBe("none");

  // Overview: "Coming up" opens the same assignment in Canvas.
  await page.goto(`/areas/academics?course=${course.data.id}`);
  await expect(
    page
      .getByRole("region", { name: "Coming up" })
      .getByRole("link", { name: title }),
  ).toHaveAttribute("href", web);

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

  // Search: the assignment result opens Canvas too.
  await expect(
    page.getByRole("heading", { name: "Today", exact: true }),
  ).toBeVisible();
  await expect(async () => {
    await page.getByRole("button", { name: "Search workspace" }).click();
    await expect(page.getByRole("dialog")).toBeVisible({ timeout: 1000 });
  }).toPass();
  await page
    .getByRole("dialog")
    .getByRole("textbox", { name: "Search", exact: true })
    .fill(title);
  await expect(
    page.locator(".search-results").getByRole("link", { name: title }),
  ).toHaveAttribute("href", web);

  // Last (the test browser keeps a pending "open app" prompt afterwards):
  // tapping it hands the address to the Canvas app and Life OS stays put.
  await page.keyboard.press("Escape");
  await page.goto(`/areas/academics?course=${course.data.id}&view=assessments`);
  const here = page.url();
  await page.getByRole("link", { name: title, exact: true }).click();
  await expect.poll(() => tried.includes(app)).toBe(true);
  await page.waitForTimeout(2500);
  expect(page.url()).toBe(here);
  expect(webLoaded).toBe(false);
});
