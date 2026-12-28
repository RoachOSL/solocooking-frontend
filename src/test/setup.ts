/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import '@testing-library/jest-dom/vitest'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { i18n } from '@/shared/i18n/i18n'
import { fakeBackend } from './msw/handlers'
import { server } from './msw/server'

window.matchMedia = ((query: string) => ({
  matches: query.includes('prefers-reduced-motion'),
  media: query,
  onchange: null,
  addListener: () => {},
  removeListener: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => false,
})) as typeof window.matchMedia

window.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

window.scrollTo = () => {}

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(async () => {
  await i18n.changeLanguage('en')
  server.resetHandlers()
  fakeBackend.reset()
})
afterAll(() => server.close())
