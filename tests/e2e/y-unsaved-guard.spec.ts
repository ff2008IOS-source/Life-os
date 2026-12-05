/**
 * The unsaved-changes guard: an unrelated button or a save the server
 * rejects must not make typed text look saved. Closing then asks first.
 */
import { test, expect } from "./fixtures";

async function signIn(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill("beta@example.invalid");
  await page.getByLabel("Password", { exact: true }).fill("test-password-only");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Today", exact: true }),
  ).toBeVisible();
  await page.request.post("/api/v1/workspace/initialize", {
    headers: { Origin: "http://127.0.0.1:3000" },
  });
}

test("an unrelated button and a failed save keep the guard; closing asks", async ({
  page,
}) => {
  await signIn(page);
  await page.goto("/planner?section=tasks");
  await page.getByRole("button", { name: "New task", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog
    .getByRole("textbox", { name: "Title", exact: true })
    .fill("[TEST] Guarded draft");
  // Unrelated buttons inside the dialog.
  await dialog.getByRole("button", { name: "Exact time", exact: true }).click();
  await dialog.getByRole("button", { name: "Date only", exact: true }).click();
  // A save the server rejects.
  await page.route("**/api/v1/tasks", (route) =>
    route.request().method() === "POST"
      ? route.fulfill({
          status: 500,
          json: { error: { message: "Synthetic save failure" } },
        })
      : route.continue(),
  );
  const rejected = page.waitForResponse(
    (r) =>
      new URL(r.url()).pathname === "/api/v1/tasks" &&
      r.request().method() === "POST",
  );
  await dialog.getByRole("button", { name: "Save task", exact: true }).click();
  expect((await rejected).status()).toBe(500);
  await expect(dialog).toBeVisible();

  let asked = "";
  page.once("dialog", (d) => {
    asked = d.message();
    void d.dismiss();
  });
  await page.keyboard.press("Escape");
  await expect.poll(() => asked).toContain("Discard your changes?");
  // Dismissing keeps the dialog and the text.
  await expect(
    dialog.getByRole("textbox", { name: "Title", exact: true }),
  ).toHaveValue("[TEST] Guarded draft");
});

test("a dialog you haven't changed closes without asking", async ({ page }) => {
  await signIn(page);
  await page.goto("/planner?section=tasks");
  await page.getByRole("button", { name: "New task", exact: true }).click();
  let asked = false;
  page.on("dialog", (d) => {
    asked = true;
    void d.dismiss();
  });
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  expect(asked).toBe(false);
});
