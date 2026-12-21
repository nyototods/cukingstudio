import { expect, test } from "@playwright/test";
import { site } from "../../src/content/site";

test("bio and social links", async ({ page }) => {
  await page.goto("/");
  for (const line of site.bio) await expect(page.getByText(line)).toBeAttached();
  await expect(page.locator('a[href="https://www.instagram.com/nyuudesigns"]')).toBeAttached();
  await expect(page.locator('a[href="https://www.threads.com/@nyuudesigns"]')).toBeAttached();
});

test("copying the email wakes the cat", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const contact = page.locator("#contact");
  await contact.scrollIntoViewIfNeeded();
  await expect(contact.getByTestId("cuking-face")).toHaveAttribute("data-mood", "asleep");
  await contact.getByRole("button", { name: "Copy email" }).click();
  await expect(contact.getByText("Copied")).toBeVisible();
  await expect(contact.getByTestId("cuking-face")).toHaveAttribute("data-mood", "happy");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("adiyatmaneo@gmail.com");
});

test("blocked clipboard selects the address instead of lying", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("no")) } });
  });
  await page.goto("/");
  const contact = page.locator("#contact");
  await contact.getByRole("button", { name: "Copy email" }).click();
  await expect.poll(() => page.evaluate(() => getSelection()?.toString())).toBe("adiyatmaneo@gmail.com");
  await expect(contact.getByText("Copied")).toHaveCount(0);
  await expect(contact.locator('a[href="mailto:adiyatmaneo@gmail.com"]')).toBeVisible();
});
