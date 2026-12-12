import { defineConfig, devices } from "@playwright/test";
import { ENV } from "./config/environment";
import { ADMIN_STORAGE_STATE } from "./src/constants/paths";

export default defineConfig({
  testDir: "./tests",
  outputDir: "./test-results", // screenshots, videos, traces per test
  timeout: 120_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: ENV.retries,
  workers: ENV.workers,

  reporter: [
    ["list"],
    ["html", { outputFolder: "reports/html-report", open: "never" }],
    ["junit", { outputFile: "reports/junit/results.xml" }],
    ["json", { outputFile: "reports/json/results.json" }],
  ],

  use: {
    baseURL: ENV.baseURL,
    headless: ENV.headless,
    viewport: { width: 1440, height: 900 },
    actionTimeout: 20_000,
    navigationTimeout: 60_000,
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    trace: "retain-on-failure",
  },

  projects: [
    {
      name: "setup",
      testMatch: /.*\.setup\.ts/,
      use: {
        ...devices["Desktop Firefox"],
        storageState: { cookies: [], origins: [] },
      },
    },
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        storageState: ADMIN_STORAGE_STATE,
      },
      dependencies: ["setup"],
    },
    {
      name: "firefox",
      use: {
        ...devices["Desktop Firefox"],
        viewport: { width: 1440, height: 900 },
        storageState: ADMIN_STORAGE_STATE,
      },
      dependencies: ["setup"],
    },
  ],

  metadata: { environment: ENV.name, baseURL: ENV.baseURL },
});
