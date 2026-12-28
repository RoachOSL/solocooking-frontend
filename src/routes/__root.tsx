/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { createRootRoute } from '@tanstack/react-router'
import { App } from '@/app/App'

export const Route = createRootRoute({
  component: App,
  staticData: { title: 'Not found' },
})
