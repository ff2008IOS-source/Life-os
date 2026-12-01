import { test, expect } from "./fixtures";
test("provider cooldown keeps the draft, explains the exact pause, refreshes status and never automatically resends", async ({
  page,
}) => {
  let posts = 0,
    retryUntil = 0,
    cooling = false;
  const limits = () => ({
    available_tokens: cooling ? 0 : 8000,
    remaining_requests: 10,
    daily_limit: 10,
    reason: cooling ? "provider" : null,
    retry_at: cooling ? new Date(retryUntil).toISOString() : null,
    reset_at: "2099-11-08T07:00:00Z",
  });
  await page.route("**/api/v1/assistant*", async (route) => {
    if (route.request().method() === "POST") {
      posts++;
      retryUntil = (await page.evaluate(() => Date.now())) + 6000;
      cooling = true;
      return route.fulfill({
        status: 429,
        json: {
          error: {
            code: "AI_PROVIDER_LIMIT",
            message: "Free provider allowance temporarily full.",
            retry_at: new Date(retryUntil).toISOString(),
          },
          limits: limits(),
        },
      });
    }
    return route.fulfill({
      json: {
        configured: true,
        settings: { enabled: true, free_plan_confirmed: true, daily_limit: 10 },
        conversations: [],
        usage: { requests: 0 },
        limits: limits(),
      },
    });
  });
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill("beta@example.invalid");
  await page.getByLabel("Password", { exact: true }).fill("test-password-only");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Today", exact: true }),
  ).toBeVisible();
  await page.goto("/reviews");
  await page
    .getByRole("button", { name: "Start weekly debrief", exact: true })
    .click();
  // The older prepared review lives under "Classic review tools".
  await page.getByText(/Classic review tools/).click();
  await expect(page.getByLabel("First review question")).toBeVisible();
  await page.getByLabel("Your response").fill("What is my next midterm?");
  await page.getByRole("button", { name: "Send review response" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Try again in" }),
  ).toBeVisible();
  await expect(page.getByLabel("Your response")).toHaveValue(
    "What is my next midterm?",
  );
  await expect(
    page.getByRole("button", { name: "Send review response" }),
  ).toBeDisabled();
  cooling = false;
  await expect(
    page.getByRole("button", { name: "Send review response" }),
  ).toBeEnabled({ timeout: 10000 });
  expect(posts).toBe(1);
});
