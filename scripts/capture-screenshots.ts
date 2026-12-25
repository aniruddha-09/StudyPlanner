import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const outDir = path.join(process.cwd(), "docs/screenshots");
fs.mkdirSync(outDir, { recursive: true });

const BASE = process.env.SCREENSHOT_BASE_URL ?? "http://localhost:3000";

async function shot(page: import("@playwright/test").Page, name: string, fullPage = true) {
  await page.waitForTimeout(1800);
  await page.screenshot({ path: path.join(outDir, name), fullPage });
}

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });

  await page.goto(`${BASE}/login`);
  await shot(page, "login.png");

  await page.getByTestId("try-demo").click();
  await page.getByTestId("dashboard").waitFor({ timeout: 20000 });
  await page.locator(".recharts-wrapper").first().waitFor({ timeout: 15000 });
  await page.waitForTimeout(1500);
  await shot(page, "dashboard-light.png", false);

  const dark = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  await dark.addInitScript(() => {
    localStorage.setItem("theme", "dark");
  });
  await dark.goto(`${BASE}/login`);
  await dark.getByTestId("try-demo").click();
  await dark.getByTestId("dashboard").waitFor({ timeout: 20000 });
  await dark.locator(".recharts-wrapper").first().waitFor({ timeout: 15000 });
  await dark.evaluate(() => {
    document.documentElement.classList.add("dark");
    window.dispatchEvent(new Event("resize"));
  });
  await dark.waitForTimeout(1500);
  await shot(dark, "dashboard-dark.png", false);

  await page.goto(`${BASE}/dsa`);
  await page.getByTestId("dsa-page").waitFor();
  await shot(page, "dsa.png");

  await page.goto(`${BASE}/tracks`);
  await page.getByTestId("tracks-page").waitFor();
  await shot(page, "tracks.png");

  await page.goto(`${BASE}/revisions`);
  await page.getByTestId("revisions-page").waitFor();
  await shot(page, "revisions.png");

  await page.goto(`${BASE}/timer`);
  await page.getByTestId("timer-page").waitFor();
  await shot(page, "timer.png");

  await page.goto(`${BASE}/`);
  await page.getByTestId("open-coach").click();
  await page.getByTestId("coach-panel").waitFor();
  await page.getByRole("button", { name: "What should I study today?" }).click();
  await page.waitForTimeout(800);
  await shot(page, "coach.png");

  await page.goto(`${BASE}/settings`);
  await page.getByTestId("settings-page").waitFor();
  await shot(page, "settings.png");

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobile.goto(`${BASE}/login`);
  await mobile.getByTestId("try-demo").click();
  await mobile.getByTestId("dashboard").waitFor({ timeout: 20000 });
  await mobile.locator(".recharts-wrapper").first().waitFor({ timeout: 15000 });
  await mobile.waitForTimeout(1500);
  await mobile.screenshot({ path: path.join(outDir, "mobile.png"), fullPage: false });

  const onboard = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  const email = `shot-${Date.now()}@studyplanner.app`;
  await onboard.goto(`${BASE}/login`);
  await onboard.getByRole("button", { name: "Create Account" }).first().click();
  await onboard.getByPlaceholder("Display name").fill("Screenshot User");
  await onboard.getByPlaceholder("Email").fill(email);
  await onboard.getByPlaceholder("Password").fill("Password1");
  await onboard.locator("form").getByRole("button", { name: "Create Account" }).click();
  await onboard.getByTestId("onboarding-page").waitFor({ timeout: 20000 });
  await onboard.getByPlaceholder("Display name").fill("Screenshot User");
  await shot(onboard, "onboarding.png");

  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
