import { expect, test } from "@playwright/test";

const titles: Record<string, string> = {
  purwakala: "Purwakala", blockhub: "Blockhub", lapakinstan: "lapakinstan", tonera: "Tonera", moda: "MØDA", sebyswap: "SebySwap", financer: "Financer",
};

test("every project has a page, unknown ones do not", async ({ page }) => {
  for (const [slug, title] of Object.entries(titles)) {
    expect((await page.goto(`/work/${slug}`))?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    const together = ["tonera", "moda", "financer"].includes(slug);
    await expect(page.getByText(together ? /^Made with a friend/ : "Solo project")).toBeVisible();
  }
  await expect(page.getByRole("link", { name: /Next project/ })).toHaveAttribute("href", "/work/purwakala/");
  expect((await page.goto("/work/nope"))?.status()).toBe(404);
});

test("the game says it is a class assignment, how the art was made, and can be played", async ({ page }) => {
  await page.goto("/work/purwakala");
  await expect(page.getByText(/class assignment, 2026/)).toBeVisible();
  await expect(page.getByText(/my pen sketches\. ChatGPT .* menu background/)).toBeVisible();
  await expect(page.getByRole("link", { name: /Play it/ })).toHaveAttribute("href", "https://purwakala.netlify.app/");
});

test("modifier click opens a new tab and leaves this one alone", async ({ page, context, isMobile }) => {
  test.skip(isMobile, "no modifier keys on phones");
  await page.goto("/work/financer");
  const popup = context.waitForEvent("page");
  await page.getByRole("link", { name: /Next project/ }).click({ modifiers: ["ControlOrMeta"] });
  await (await popup).waitForURL(/\/work\/purwakala\/$/);
  await expect(page).toHaveURL(/\/work\/financer\/$/);
  await expect(page.getByTestId("cartridge")).toHaveCount(0);
});

test("Back returns to the project you opened", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(500);
  await page.locator("#work-tonera").evaluate((el) => scrollTo(0, el.getBoundingClientRect().top + scrollY + 60));
  await page.waitForTimeout(400);
  await page.locator('#work-tonera a[href="/work/tonera/"]').first().click();
  await expect(page).toHaveURL(/\/work\/tonera\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tonera");
  await expect(page.getByTestId("cartridge")).toHaveCount(0);
  await page.goBack();
  await expect(page.locator("#work-tonera h2")).toBeInViewport();
});
