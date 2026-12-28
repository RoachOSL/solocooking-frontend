/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { QueryClientProvider } from '@tanstack/react-query'
import { createMemoryHistory, RouterProvider } from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { createAppRouter } from '@/app/router'
import { createQueryClient } from '@/shared/lib/api/queryClient'

export async function openPage(path: string, { retry = 0 } = {}) {
  const queryClient = createQueryClient()
  queryClient.setDefaultOptions({ queries: { retry } })
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider
        router={createAppRouter(
          createMemoryHistory({ initialEntries: [path] }),
        )}
      />
    </QueryClientProvider>,
  )
  await screen.findByRole('heading', { level: 1 })
}
