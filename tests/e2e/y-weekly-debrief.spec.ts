import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
test.use({ calendarReady: true });

test("the weekly debrief asks one question at a time, builds the record and saves it only when checked", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const conversation = "77777777-7777-4777-8777-777777777777";
  const exchanges: unknown[] = [];
  let posted = 0;
  await page.route("**/api/v1/assistant*", async (route) => {
    const req = route.request();
    if (req.method() === "POST") {
      posted++;
      const body = req.postDataJSON();
      exchanges.push({
        id: body.request_id,
        question: body.question,
        status: "completed",
        response: {
          answer:
            "You planned three ECON 115 practice sets; the records show two finished.",
          question: "What stopped the third practice set?",
          stage: 1,
          source_ids: [],
          unknowns: [],
          next_actions: [],
        },
        sources: [],
        error: null,
      });
      return route.fulfill({
        json: { conversation_id: conversation, status: "completed" },
      });
    }
    if (req.url().includes("?conversation="))
      return route.fulfill({ json: { exchanges } });
    return route.fulfill({
      json: {
        configured: true,
        conversations: exchanges.length ? [{ id: conversation }] : [],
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
  const start = page.getByRole("button", { name: "Start weekly debrief" });
  const resume = page.getByRole("button", { name: /Resume week of Nov 9/ });
  await expect(start.or(resume).first()).toBeVisible();
  if (await start.count()) await start.click();
  else await page.getByRole("button", { name: /Resume week of Nov 9/ }).click();
  const debrief = page.getByRole("region", { name: "Weekly debrief" });
  await expect(debrief).toBeVisible();
  await expect(debrief.getByText("NBA Career Weekly Debrief")).toBeVisible();
  await expect(
    debrief.getByRole("list", { name: "Stages" }).getByRole("listitem"),
  ).toHaveCount(9);

  // One question at a time.
  await debrief.getByRole("button", { name: "Begin the debrief" }).click();
  await expect(
    debrief.getByText("What stopped the third practice set?"),
  ).toBeVisible();
  await debrief.getByLabel("Your answer").fill("Travel ate Thursday night.");
  await debrief.getByRole("button", { name: "Send answer" }).click();
  await expect.poll(() => posted).toBe(2);

  // The record the conversation built (stored with the review).
  const ws = await (await page.request.get("/api/v1/workspace")).json();
  const review = ws.reviews.find(
    (r: { period_start: string }) => r.period_start === "2026-11-09",
  );
  const fields = [
    "period_start",
    "period_end",
    "completed_at",
    "achievements",
    "obstacles",
    "missed_commitments",
    "decisions",
    "priorities",
    "conversation_summary",
  ];
  const data = Object.fromEntries(fields.map((f) => [f, review[f]]));
  const patched = await page.request.patch(`/api/v1/reviews/${review.id}`, {
    headers: { Origin: "http://127.0.0.1:3000" },
    data: {
      version: review.version,
      data: {
        ...data,
        details: {
          ...(review.details ?? {}),
          debrief: {
            stage: 9,
            finished: true,
            record: {
              commitments: [
                {
                  title: "Three ECON 115 practice sets",
                  status: "partial",
                  why: "Team travel",
                },
                {
                  title: "Email the video coordinator",
                  status: "completed_self_reported",
                },
              ],
              lessons: ["Plan study around travel days first."],
              priorities: [
                {
                  title: "ECON 115 Exam 3",
                  done_when: "two timed practice papers marked",
                },
                {
                  title: "PSYC 100 final prep",
                  done_when: "chapters 7–10 flashcards done",
                },
                { title: "Follow up with Kaden", done_when: "message sent" },
              ],
              actions: [
                {
                  title: "[TEST] ECON 115 timed practice paper",
                  due: "2026-11-17",
                  minutes: 90,
                },
                {
                  title: "[TEST] Message Kaden",
                  due: "2026-11-18",
                  minutes: 15,
                },
              ],
            },
          },
        },
      },
    },
  });
  expect(patched.status(), await patched.text()).toBe(200);
  await page.reload();
  await page.getByRole("button", { name: /Resume week of Nov 9/ }).click();
  const record = page.getByRole("complementary", {
    name: "This week's record",
  });
  await expect(record.getByText("Partly done")).toBeVisible();
  await expect(record.getByText("ECON 115 Exam 3")).toBeVisible();
  await expect(
    record.getByText("Done when two timed practice papers marked"),
  ).toBeVisible();
  // Leave one action out, then save.
  await record.getByRole("checkbox", { name: /Message Kaden/ }).uncheck();
  const axe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(axe.violations).toEqual([]);
  await record.getByRole("button", { name: "Finish and save" }).click();
  await expect(record.getByText("Review saved and checked")).toBeVisible();
  await expect(record.getByText("1 task created")).toBeVisible();

  const after = await (await page.request.get("/api/v1/workspace")).json();
  const saved = after.reviews.find((r: { id: string }) => r.id === review.id);
  expect(saved.completed_at).toBeTruthy();
  expect(saved.priorities).toContain("1. ECON 115 Exam 3");
  expect(saved.missed_commitments).toContain(
    "Three ECON 115 practice sets — Partly done (Team travel)",
  );
  const titles = after.tasks.map((t: { title: string }) => t.title);
  expect(titles).toContain("[TEST] ECON 115 timed practice paper");
  expect(titles).not.toContain("[TEST] Message Kaden");
});
