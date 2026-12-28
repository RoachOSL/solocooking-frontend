/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { defineConfig } from '@playwright/test'

const ADDRESS = 'http://localhost:4174'

export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  workers: 3,
  reporter: 'list',
  use: {
    baseURL: ADDRESS,
    channel: 'msedge',
    locale: 'en-US',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    {
      name: 'phone',
      use: {
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      },
    },
  ],
  webServer: {
    command: 'npm run build:demo && npm run preview:demo',
    url: ADDRESS,
    reuseExistingServer: false,
    timeout: 60_000,
  },
})
