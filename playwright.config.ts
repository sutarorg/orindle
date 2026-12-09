import { defineConfig, devices } from "@playwright/test";

/**
 * Browser QA for Stage 1.
 * Two servers are managed automatically:
 *  - :3000 production build, default (empty-content) mode
 *  - :3001 production build with ORINDLE_ENABLE_TEST_FIXTURES=1 (test fixtures)
 * Prebuild first: `npm run build`.
 */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "off",
    video: "off",
    screenshot: "off",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: "npx next start -p 3000",
      url: "http://127.0.0.1:3000",
      reuseExistingServer: true,
      timeout: 120_000,
    },
    {
      // Fixture mode needs its own BUILD: static shells prerender with whatever env
      // the build saw, so we build a second output dir (.next-fixtures) with the
      // fixture flag set and serve it on :3001. Test environment only.
      command:
        "ORINDLE_ENABLE_TEST_FIXTURES=1 ORINDLE_FIXTURE_BUILD=1 npx next build && ORINDLE_ENABLE_TEST_FIXTURES=1 ORINDLE_FIXTURE_BUILD=1 npx next start -p 3001",
      url: "http://127.0.0.1:3001",
      reuseExistingServer: true,
      timeout: 300_000,
    },
  ],
});
