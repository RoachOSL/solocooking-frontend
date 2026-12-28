/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import {
  getRecipesHandler,
  getRecipesHandlerResponse200,
} from '@/shared/lib/api/__generated__/handlers'
import { createRecipeSummaryDTO } from '@/shared/lib/api/__generated__/mocks'
import { server } from '@/test/msw/server'
import { openPage } from '@/test/openPage'

const GRID_COLUMN_COUNTS = [1, 2, 3, 4]

function pageHolding(name: string, number: number) {
  return {
    content: [createRecipeSummaryDTO({ name })],
    page: { number, size: 1, totalElements: 2, totalPages: 2 },
  }
}

describe('RecipeListPage', () => {
  it('says that there are no recipes yet', async () => {
    server.use(
      getRecipesHandler({
        content: [],
        page: { number: 0, size: 24, totalElements: 0, totalPages: 0 },
      }),
    )
    await openPage('/recipes')

    expect(await screen.findByText('No recipes yet.')).toBeInTheDocument()
  })

  it('asks for a page that fills whole rows at every width', async () => {
    let size = 0
    server.use(
      getRecipesHandler(({ request }) => {
        size = Number(new URL(request.url).searchParams.get('size'))
        return getRecipesHandlerResponse200(pageHolding('Pancakes', 0))
      }),
    )
    await openPage('/recipes')
    await screen.findByText('Pancakes')

    expect(size).toBeGreaterThan(0)
    expect(GRID_COLUMN_COUNTS.map((columns) => size % columns)).toEqual([
      0, 0, 0, 0,
    ])
  })

  it('keeps the previous page on screen while the next one loads', async () => {
    let isNextPageRequested = false
    server.use(
      getRecipesHandler(async ({ request }) => {
        if (new URL(request.url).searchParams.get('page') === '1') {
          isNextPageRequested = true
          await delay(300)
          return getRecipesHandlerResponse200(pageHolding('Goulash', 1))
        }
        return getRecipesHandlerResponse200(pageHolding('Pancakes', 0))
      }),
    )
    await openPage('/recipes')
    await screen.findByText('Pancakes')

    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    await waitFor(() => expect(isNextPageRequested).toBe(true))

    expect(screen.getByText('Pancakes')).toBeInTheDocument()
    expect(await screen.findByText('Goulash')).toBeInTheDocument()
    expect(screen.queryByText('Pancakes')).not.toBeInTheDocument()
  })

  it('renders recipes from the API', async () => {
    await openPage('/recipes')

    expect(await screen.findByText('Pancakes')).toBeInTheDocument()
    expect(screen.getByText('Tomato Soup')).toBeInTheDocument()
  })

  it('shows a friendly error with retry when the API fails', async () => {
    server.use(
      getRecipesHandler(() =>
        HttpResponse.json({ detail: 'boom' }, { status: 500 }),
      ),
    )
    await openPage('/recipes')

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(
      'The server ran into a problem. Please try again later.',
    )
    expect(
      screen.getByRole('button', { name: 'Try again' }),
    ).toBeInTheDocument()
  })
})
