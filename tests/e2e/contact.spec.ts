import { expect, test } from "@playwright/test";
import { site } from "../../src/content/site";

test("bio and social links", async ({ page }) => {
  await page.goto("/");
  for (const line of site.bio) await expect(page.getByText(line)).toBeAttached();
  await expect(page.locator("#about").getByRole("link", { name: /^Color Psychology in UI Design/ })).toHaveAttribute("href", /fc57d9a90ec1\?sk=/);
  const contact = page.locator("#contact");
  await expect(contact.getByRole("link", { name: "Instagram" })).toHaveAttribute("href", "https://www.instagram.com/nyuudesigns");
  await expect(contact.getByRole("link", { name: "Behance" })).toHaveAttribute("href", "https://www.behance.net/nyoktod");
  await expect(contact.getByRole("link", { name: "Medium" })).toHaveAttribute("href", "https://medium.com/@nyototod");
  await expect(contact.getByRole("link", { name: "Threads" })).toHaveCount(0);
});

test("the Fastwork button is there and not covered by the cat", async ({ page }) => {
  await page.goto("/");
  const hire = page.getByRole("link", { name: "Hire me on Fastwork" });
  await expect(hire).toHaveAttribute("href", /^https:\/\/fastwork\.id\/byob\/DBngJo3Y7U/);
  await hire.click({ trial: true });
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
