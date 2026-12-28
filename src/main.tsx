/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import './index.css'
import './shared/i18n/i18n'
import { queryClient } from './shared/lib/api/queryClient'
import { createAppRouter } from './app/router'

if (import.meta.env.MODE === 'demo') {
  const { startDemo } = await import('./mocks/startDemo')
  await startDemo()
}

const router = createAppRouter()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
