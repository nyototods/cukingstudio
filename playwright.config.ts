import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 4,
  timeout: 30_000,
  use: { baseURL: `http://localhost:${process.env.E2E_PORT ?? 3100}`, launchOptions: { args: ["--use-angle=metal", "--enable-gpu"] } },
  webServer: process.env.E2E_PORT ? undefined : { command: "node scripts/serve.mjs 3100", url: "http://localhost:3100", reuseExistingServer: true },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
  ],
});
