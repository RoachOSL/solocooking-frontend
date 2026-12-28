/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { test as base, expect } from '@playwright/test'

export const test = base.extend<{ failOnBrowserErrors: void }>({
  failOnBrowserErrors: [
    async ({ page }, use) => {
      const problems: string[] = []
      page.on('pageerror', (error) => problems.push(error.message))
      page.on('console', (message) => {
        if (['error', 'warning'].includes(message.type())) {
          problems.push(message.text())
        }
      })

      await use()

      expect(problems, 'errors and warnings in the browser').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
