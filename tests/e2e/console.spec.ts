import { expect, test } from "@playwright/test";

const stage = "[data-testid=hero-stage]";

test("draws the 3D console", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(`${stage} canvas`)).toBeVisible({ timeout: 15_000 });
});

test("swaps to the flat cat when WebGL dies mid-visit", async ({ page }) => {
  await page.goto("/");
  await page.locator(`${stage} canvas`).waitFor({ timeout: 15_000 });
  await page.waitForTimeout(500);
  await page.locator(`${stage} canvas`).evaluate((c) => c.dispatchEvent(new Event("webglcontextlost", { cancelable: true })));
  await expect(page.getByTestId("cuking-fallback")).toBeVisible();
  await expect(page.locator(`${stage} canvas`)).toHaveCount(0);
});

test("shows the flat cat when WebGL is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/");
  await expect(page.getByTestId("cuking-fallback")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("link", { name: "Open Blockhub" })).toBeVisible();
});
