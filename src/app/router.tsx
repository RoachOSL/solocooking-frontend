/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { createRouter, type RouterHistory } from '@tanstack/react-router'
import type { en } from '@/shared/i18n/en'
import { routeTree } from '../routeTree.gen'
import { RouteErrorPage } from './RouteErrorPage'

export function createAppRouter(history?: RouterHistory) {
  return createRouter({
    routeTree,
    history,
    scrollRestoration: true,
    defaultErrorComponent: () => <RouteErrorPage problem="pageFailed" />,
    defaultNotFoundComponent: () => <RouteErrorPage problem="pageMissing" />,
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>
  }
  interface StaticDataRouteOption {
    title: keyof typeof en.pageTitle
  }
}
