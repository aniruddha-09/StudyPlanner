import { expect, test } from "@playwright/test";

test("login page shows demo account entry", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("button", { name: "Try Demo Account" })).toBeVisible();
  await expect(page.getByText("demo@studyplanner.app")).toBeVisible();
});

test("demo user can open dashboard, dsa, and coach", async ({ page }) => {
  await page.goto("/login");
  await page.getByTestId("try-demo").click();
  await expect(page.getByTestId("dashboard")).toBeVisible({ timeout: 20_000 });
  await page.goto("/dsa");
  await expect(page.getByTestId("dsa-page")).toBeVisible();
  await page.getByTestId("open-coach").click();
  await expect(page.getByTestId("coach-panel")).toBeVisible();
  await page.getByRole("button", { name: "What should I study today?" }).click();
  await expect(page.getByTestId("coach-panel")).toContainText("minute plan");
});

test("new account can register and land on onboarding", async ({ page }) => {
  const email = `learner-${Date.now()}@studyplanner.app`;
  await page.goto("/login");
  await page.getByRole("button", { name: "Create Account" }).click();
  await page.getByPlaceholder("Display name").fill("New Learner");
  await page.getByPlaceholder("Email").fill(email);
  await page.getByPlaceholder("Password").fill("Password1");
  await page.locator("form").getByRole("button", { name: "Create Account" }).click();
  await expect(page.getByTestId("onboarding-page")).toBeVisible({ timeout: 20_000 });
});

test("demo user can open tracks, revisions, timer, and settings", async ({ page }) => {
  await page.goto("/login");
  await page.getByTestId("try-demo").click();
  await expect(page.getByTestId("dashboard")).toBeVisible({ timeout: 20_000 });
  await page.goto("/tracks");
  await expect(page.getByTestId("tracks-page")).toBeVisible();
  await page.goto("/revisions");
  await expect(page.getByTestId("revisions-page")).toBeVisible();
  await page.goto("/timer");
  await expect(page.getByTestId("timer-page")).toBeVisible();
  await page.goto("/settings");
  await expect(page.getByTestId("settings-page")).toBeVisible();
});
