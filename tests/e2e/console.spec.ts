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

test("the canvas fills the stage, so clicks land where the cat is", async ({ page }) => {
  await page.goto("/");
  const canvas = page.locator(`${stage} canvas`);
  await canvas.waitFor({ timeout: 15_000 });
  await page.waitForTimeout(1200);
  const [c, s] = [await canvas.boundingBox(), await page.locator(stage).boundingBox()];
  expect(Math.round(c!.width)).toBe(Math.round(s!.width));
  expect(Math.round(c!.height)).toBe(Math.round(s!.height));
});

test("ears and tail change the project, the paw opens it", async ({ page, isMobile }) => {
  test.slow();
  test.skip(isMobile, "positions below are for the desktop stage");
  await page.goto("/");
  await page.locator(`${stage} canvas`).waitFor({ timeout: 15_000 });
  await page.waitForTimeout(1500);
  const open = page.locator(`${stage} a.pill`);

  // The head follows the cursor, so settle first, then look for the part nearby.
  const find = async (x: number, y: number, cursor: string) => {
    for (const [dx, dy] of [[0, 0], [12, 0], [-12, 0], [0, 14], [0, -14], [24, 0], [-24, 0], [0, 28], [24, 28], [-24, -28]]) {
      await page.mouse.move(x + dx, y + dy);
      await page.waitForTimeout(450);
      if ((await page.evaluate(() => document.body.style.cursor)) === cursor) return;
    }
    throw new Error(`nothing with cursor "${cursor}" near ${x},${y}`);
  };

  await find(850, 400, "pointer");
  await page.mouse.down();
  await page.mouse.up();
  await expect(open).toHaveText("Open lapakinstan");

  await find(648, 370, "pointer");
  await page.mouse.down();
  await page.mouse.up();
  await expect(open).toHaveText("Open Blockhub");

  // Crank the tail clockwise around its hub. It may still be finishing its flourish, so allow retries.
  await expect(async () => {
    await page.mouse.move(1040, 440);
    await page.waitForTimeout(900);
    await page.mouse.down();
    for (const [x, y] of [[1080, 480], [1090, 530], [1070, 590], [1010, 620], [960, 620]]) await page.mouse.move(x, y, { steps: 4 });
    await page.mouse.up();
    await expect(open).not.toHaveText("Open Blockhub", { timeout: 500 });
  }).toPass({ timeout: 20_000 });
  const name = (await open.innerText()).replace("Open ", "");

  await find(905, 600, "pointer");
  await page.mouse.down();
  await page.mouse.up();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  await expect(page).toHaveURL(/\/work\//);
});
