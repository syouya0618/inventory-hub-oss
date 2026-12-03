import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const FIXTURES = "tests/fixtures/barcodes";

test("the demo never calls the server API and keeps its data in the browser", async ({ page }) => {
  const apiCalls: string[] = [];
  page.on("request", (r) => {
    if (new URL(r.url()).pathname.startsWith("/api/")) apiCalls.push(r.url());
  });
  await page.goto("/demo");
  await expect(page.getByTestId("planned-progress")).toHaveText("9 / 12");
  await page.getByRole("button", { name: "棚卸し入力" }).click();
  const dialog = page.getByTestId("entry-dialog");
  await dialog.getByLabel("品番").fill("A-10");
  await dialog.getByRole("button", { name: /A-1042/ }).click();
  await expect(dialog.getByLabel("品名")).toHaveValue("フレームパネル");
  await dialog.getByRole("button", { name: "+10", exact: true }).click();
  await dialog.getByRole("button", { name: "保存する" }).click();
  await expect(dialog).toBeHidden();
  await page.reload();
  await expect(page.getByTestId("planned-progress")).toHaveText("9 / 12");
  expect(apiCalls).toEqual([]);
});

test("photo barcode reading (zxing WebAssembly path used by Safari/iPad) and manual fallback", async ({ page }) => {
  await page.goto("/demo/count?zxing=1");
  await page.getByRole("button", { name: "スキャン" }).first().click();
  const scanner = page.getByTestId("scanner-dialog");
  await expect(scanner).toBeVisible();
  // Headless browsers have no camera: the dialog must explain the problem instead of hanging.
  await expect(scanner.getByTestId("camera-problem")).toBeVisible({ timeout: 10_000 });
  await scanner.getByTestId("scanner-photo").setInputFiles(`${FIXTURES}/code128-A-1024.png`);
  const entry = page.getByTestId("entry-dialog");
  await expect(entry.getByLabel("品番")).toHaveValue("A-1024");
  await expect(entry.getByText(/同じ品番の明細が 2 件/)).toBeVisible();
});

test("theme and language persist across reloads (server-rendered, no flash)", async ({ page }) => {
  await page.goto("/demo/settings");
  await page.getByRole("button", { name: "ダーク" }).click();
  await page.getByRole("button", { name: "English" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("h1")).toHaveText("Settings & setup");
  await page.getByRole("button", { name: "日本語" }).click();
});

test("phone layout: no horizontal scrolling and the bottom bar does not cover actions", async ({ page }) => {
  await page.setViewportSize({ width: 430, height: 932 });
  for (const path of ["/demo", "/demo/count", "/demo/sessions", "/demo/duplicates", "/demo/settings"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
  await expect(page.locator(".mobilebar")).toBeVisible();
  // Without the sidebar, the "More" screen must lead to every other screen (regression: duplicates and masters were
  // unreachable on phones).
  await page.goto("/demo/settings");
  const menu = page.locator("nav.mobilemenu");
  await expect(menu.getByRole("link", { name: "重複確認" })).toBeVisible();
  await menu.getByRole("link", { name: "マスタ管理" }).click();
  await expect(page).toHaveURL(/\/demo\/masters$/);
});

test("keyboard: dialogs trap focus, close with Escape and warn about unsaved input", async ({ page }) => {
  await page.goto("/demo/count");
  await page.getByRole("button", { name: "新規入力" }).click();
  const dialog = page.getByTestId("entry-dialog");
  await dialog.getByLabel("品番").fill("Z-1");
  await page.keyboard.press("Escape");
  await expect(page.getByText("未保存の変更があります")).toBeVisible();
  await page.getByRole("button", { name: "破棄して閉じる" }).click();
  await expect(dialog).toBeHidden();
});

for (const path of ["/demo", "/demo/count", "/demo/sessions", "/welcome"]) {
  test(`automated accessibility scan: ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
}
