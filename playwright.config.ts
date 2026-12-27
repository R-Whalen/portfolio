import { defineConfig, devices } from '@playwright/test'

const PORT = 3100

// Port 3100 keeps the suite clear of a dev server on 3000. Two Chromium projects: the phone one runs at a
// toolbar-height viewport (390x664), which is where layout bugs show that DevTools presets hide.
// A third project runs WebKit (the iPhone engine) and only the tests tagged `@webkit`, for behaviour Chromium does
// not reproduce, such as how Safari handles the theme-change animation. Those tests run nowhere else.
// A test with no tag runs in both Chromium projects. `@desktop` and `@phone` pin a test to one project, so the other
// never loads it and a run reports no skipped tests.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
  },
  projects: [
    { name: 'desktop', grepInvert: /@phone|@webkit/, use: { ...devices['Desktop Chrome'] } },
    {
      name: 'phone',
      grepInvert: /@desktop|@webkit/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 664 },
        hasTouch: true,
        isMobile: true,
      },
    },
    {
      name: 'webkit',
      grep: /@webkit/,
      use: { ...devices['iPhone 15'], viewport: { width: 390, height: 664 } },
    },
  ],
})
