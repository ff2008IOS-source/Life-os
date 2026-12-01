import { test, expect } from "./fixtures";
test.use({ calendarReady: true });

test("a birthday takes over the first visit of the day, once, and can add a reminder", async ({
  page,
}) => {
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill("beta@example.invalid");
  await page.getByLabel("Password", { exact: true }).fill("test-password-only");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Today", exact: true }),
  ).toBeVisible();
  const headers = { Origin: "http://127.0.0.1:3000" };
  const { today } = await (await page.request.get("/api/v1/birthdays")).json();
  const saved = await page.request.post("/api/v1/career/records", {
    headers,
    data: {
      action: "save_contact",
      name: "Jordan Birthday",
      organization: null,
      role: null,
      how_met: null,
      relationship_notes: "",
      next_follow_up_date: null,
      birthday: `2005-${today.slice(5)}`,
    },
  });
  expect(saved.status(), await saved.text()).toBe(200);
  const contactId = (await saved.json()).record?.id;
  const people = (await (await page.request.get("/api/v1/birthdays")).json())
    .people;
  expect(people.map((p: { name: string }) => p.name)).toContain(
    "Jordan Birthday",
  );

  await page.goto("/");
  const party = page.getByRole("dialog", { name: /Jordan.s birthday/ });
  await expect(party).toBeVisible();
  await expect(party.getByText(/turns \d+ today/)).toBeVisible();
  await party
    .getByRole("button", { name: "Remind me to message Jordan" })
    .click();
  await expect(party.getByText("Reminder added for Jordan")).toBeVisible();
  const tasks = (await (await page.request.get("/api/v1/workspace")).json())
    .tasks;
  expect(
    tasks.some(
      (t: { title: string }) =>
        t.title === "Wish Jordan Birthday a happy birthday",
    ),
  ).toBe(true);
  await party.getByRole("button", { name: "Continue to Today" }).click();
  await expect(party).toHaveCount(0);
  // Once a day: the next visit goes straight to Today.
  await expect
    .poll(
      async () =>
        (await (await page.request.get("/api/v1/workspace")).json()).profile
          .ui_preferences?.birthday_seen,
    )
    .toBe(today);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Today", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("dialog", { name: /birthday/ })).toHaveCount(0);
  // Leave the shared test data as it was.
  if (contactId)
    await page.request.post("/api/v1/career/records", {
      headers,
      data: { action: "archive_contact", id: contactId },
    });
});
