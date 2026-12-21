import { expect, test } from "@playwright/test";

const slugs = ["purwakala", "blockhub", "lapakinstan", "tonera", "moda", "sebyswap", "financer"];

test("introduces Dan and links every project", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("Dan Neo Adiyatma");
  await expect(page.getByText("I design interfaces. Now games, too.").first()).toBeVisible();
  for (const slug of slugs) await expect(page.locator(`#work-${slug} a[href="/work/${slug}/"]`).first()).toBeAttached();
});

test("console works from the keyboard", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Next project" }).press("Enter");
  await expect(page.getByRole("link", { name: "Open Blockhub" })).toBeVisible();
  await page.getByRole("button", { name: "Previous project" }).press("Enter");
  await page.getByRole("button", { name: "Previous project" }).press("Enter");
  await page.getByRole("link", { name: "Open Financer" }).press("Enter");
  await expect(page).toHaveURL(/\/work\/financer\/$/);
});

test("no sideways scroll", async ({ page }) => {
  await page.goto("/");
  const [doc, view] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(doc).toBe(view);
});

test("scrolling through the hero lands on the first project", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("hero-stage").waitFor();
  await page.evaluate(() => scrollTo(0, innerHeight * 2.1));
  await expect(page.getByTestId("hero-stage")).toBeHidden();
  await expect(page.locator("#work-purwakala h2")).toBeInViewport();
});

test("reduced motion removes the zoom", async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: "reduce" })).newPage();
  await page.goto("/");
  const ratio = await page.locator("#top").evaluate((el) => el.clientHeight / innerHeight);
  expect(ratio).toBeLessThan(1.05);
  await page.evaluate(() => scrollTo(0, innerHeight));
  await expect(page.locator("#work-purwakala h2")).toBeInViewport();
});

test("posters open and close", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "View It's Not Worth It" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("the photo book turns pages", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Cover", { exact: true })).toBeAttached();
  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page.getByText("Pages 1 and 2 of 21")).toBeAttached();
});

test("print work is labelled as class assignments", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#print").getByText(/class assignment/i)).toHaveCount(2);
});
