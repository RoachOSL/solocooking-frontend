/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { http, HttpResponse } from 'msw'
import { setupWorker } from 'msw/browser'
import { DEMO_INGREDIENTS, DEMO_RECIPES } from './demoData'
import { createFakeBackend } from './fakeBackend'

export async function startDemo() {
  const { handlers } = createFakeBackend({
    ingredients: DEMO_INGREDIENTS,
    recipes: DEMO_RECIPES,
  })
  const missingAnswer = http.all(
    '/api/*',
    () => new HttpResponse(null, { status: 501 }),
  )
  await setupWorker(...handlers, missingAnswer).start({
    quiet: true,
    onUnhandledFrame: 'bypass',
  })
}
