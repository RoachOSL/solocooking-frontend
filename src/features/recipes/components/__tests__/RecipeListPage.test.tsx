/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '@/test/msw/server'
import { openPage } from '@/test/openPage'

describe('RecipeListPage', () => {
  it('renders recipes from the API', async () => {
    await openPage('/recipes')

    expect(await screen.findByText('Pancakes')).toBeInTheDocument()
    expect(screen.getByText('Tomato Soup')).toBeInTheDocument()
  })

  it('shows a friendly error with retry when the API fails', async () => {
    server.use(
      http.get('/api/recipes', () =>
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
