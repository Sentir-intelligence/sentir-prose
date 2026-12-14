import { defineConfig, devices } from "@playwright/test"

// Prose journey tests. Separate from any other Playwright config in the repo
// so it can run on its own in CI: npx playwright test -c playwright.prose.config.ts
//
// The same tests run against the prototype, a local build, a preview or
// staging. Point them with PROSE_BASE_URL.
//
// Tests find things the way a user does (roles and visible labels), never by
// CSS classes or internal IDs, so they survive a rebuild and mean the same on
// the prototype and the real app.

export default defineConfig({
  testDir: "./tests/journeys",
  testIgnore: "**/_*/**", // the worked example in _example isn't run
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.PROSE_BASE_URL ?? "http://localhost:3000",
    // A recording and trace of every journey, so the FDE can review flow
    // without running anything.
    video: "on",
    trace: "on",
    screenshot: "only-on-failure",
    locale: "en-AU",
    timezoneId: "Australia/Brisbane",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["iPhone 13"] } },
  ],
})
