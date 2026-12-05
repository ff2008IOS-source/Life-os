import { test, expect } from "./fixtures";
test.use({ calendarReady: true });

test("one timer: task time logs to the task, goals get a next step, Today stays quiet", async ({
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
  const create = async (entity: string, data: unknown) => {
    const r = await page.request.post(`/api/v1/${entity}`, {
      headers: { Origin: "http://127.0.0.1:3000" },
      data,
    });
    expect(r.status(), await r.text()).toBe(201);
    return (await r.json()).data;
  };
  const task = await create("tasks", {
    title: `[TEST] Renew passport photos ${Date.now()}`,
    status: "planned",
  });

  // "Start focus" starts the one top-bar timer for the task.
  await page.evaluate(
    (t) =>
      window.dispatchEvent(
        new CustomEvent("lifeos:start-timer", {
          detail: { task_id: t.id, task_title: t.title },
        }),
      ),
    task,
  );
  const timer = page.getByRole("group", { name: "Study timer" });
  await expect(timer).toContainText(task.title);
  await page.getByRole("button", { name: "Stop and log study time" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("worked");
  // Not school work: it goes to the task, which can be ticked off here.
  await expect(
    dialog.getByRole("radio", { name: "Not a course · task only" }),
  ).toBeChecked();
  await dialog.getByLabel(`Mark “${task.title}” done`).check();
  await dialog.getByRole("button", { name: "Log to task" }).click();
  await expect(dialog).toHaveCount(0);
  await expect
    .poll(async () => {
      const all = await (await page.request.get("/api/v1/tasks")).json();
      return all.data.find((t: { id: string }) => t.id === task.id)?.status;
    })
    .toBe("completed");

  // A goal with no open task gets a next step right on Growth.
  const goal = await create("goals", {
    title: `[TEST] Learn Excel for internships ${Date.now()}`,
    progress_type: "qualitative",
  });
  await page.goto("/growth");
  await expect(
    // Growth's headline names the next goal step, or asks for one.
    page.getByRole("heading", {
      level: 1,
      name: /Every goal needs a next step|^Next: |Where you’re headed/,
    }),
  ).toBeVisible();
  await expect(page.locator(".td-summary").first()).not.toContainText(
    "all moving",
  );
  const step = page.getByLabel(`Next step for ${goal.title}`);
  // The list re-renders once fresh data arrives; wait for it to settle.
  await expect(step).toHaveCount(1);
  const stepTitle = `[TEST] Finish the VLOOKUP module ${Date.now()}`;
  await step.fill(stepTitle);
  await step.press("Enter");
  await expect(page.getByText(`Next: ${stepTitle}`).first()).toBeVisible();
  await expect(step).toHaveCount(0);

  // Today: no "All done" celebration, and the week dots stay in their column.
  await page.goto("/");
  await expect(
    page.getByRole("region", { name: "This week", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("All done", { exact: true })).toHaveCount(0);
  const dots = page.locator(".week-numbers .lv-rhythm").first();
  const column = page.locator(".week-numbers > div").first();
  const [d, c] = [await dots.boundingBox(), await column.boundingBox()];
  expect(d!.x + d!.width).toBeLessThanOrEqual(c!.x + c!.width + 1);
  await page.screenshot({
    path: "test-results/today-after-fixes.png",
    fullPage: true,
    animations: "disabled",
  });
});
