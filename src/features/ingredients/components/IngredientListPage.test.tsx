/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClientProvider } from '@tanstack/react-query'
import { delay, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import {
  createIngredientHandler,
  createIngredientHandlerResponse400,
  createIngredientHandlerResponse409,
  deleteIngredientHandler,
  deleteIngredientHandlerResponse204,
  deleteIngredientHandlerResponse409,
  getIngredientsHandler,
  getIngredientsHandlerResponse200,
  searchIngredientsHandler,
  searchIngredientsHandlerResponse200,
} from '@/shared/lib/api/__generated__/handlers'
import { createQueryClient } from '@/shared/lib/api/queryClient'
import { Toaster } from '@/shared/components/ui/sonner'
import { server } from '@/test/msw/server'
import { IngredientListPage } from './IngredientListPage'

function renderPage() {
  const queryClient = createQueryClient()
  queryClient.setDefaultOptions({ queries: { retry: false } })
  return render(
    <QueryClientProvider client={queryClient}>
      <IngredientListPage />
      <Toaster />
    </QueryClientProvider>,
  )
}

async function replaceText(field: HTMLElement, value: string) {
  await userEvent.clear(field)
  await userEvent.type(field, value)
}

async function typeSearch(value: string) {
  await replaceText(
    screen.getByRole('searchbox', { name: 'Search or add an ingredient' }),
    value,
  )
}

describe('IngredientListPage', () => {
  it('renders the catalog from the API', async () => {
    renderPage()

    expect(await screen.findByText('black pepper')).toBeInTheDocument()
    expect(screen.getByText('olive oil')).toBeInTheDocument()
  })

  it('narrows the catalog to the search term', async () => {
    renderPage()
    await screen.findByText('black pepper')

    await typeSearch('pepper')

    expect(await screen.findByText('bell pepper')).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.queryByText('olive oil')).not.toBeInTheDocument(),
    )
  })

  it('keeps the previous results on screen while the next search loads', async () => {
    renderPage()
    await screen.findByText('black pepper')

    await typeSearch('pepper')
    await waitFor(() =>
      expect(screen.queryByText('olive oil')).not.toBeInTheDocument(),
    )

    let searchStarted = false
    server.use(
      searchIngredientsHandler(async () => {
        searchStarted = true
        await delay('infinite')
        return HttpResponse.json(null)
      }),
    )

    await typeSearch('bell')
    await waitFor(() => expect(searchStarted).toBe(true))

    expect(screen.getByText('black pepper')).toBeInTheDocument()
    expect(screen.queryByText('Loading ingredients…')).not.toBeInTheDocument()
  })

  it('adds a name the catalog does not have yet, lowercased', async () => {
    renderPage()
    await screen.findByText('black pepper')

    await typeSearch('Smoked Paprika')
    await userEvent.click(
      await screen.findByRole('button', { name: 'Add smoked paprika' }),
    )

    expect(await screen.findByRole('dialog')).toHaveTextContent(
      'New ingredient',
    )
    expect(screen.getByLabelText('Name')).toHaveValue('smoked paprika')

    await userEvent.click(
      screen.getByRole('button', { name: 'Add ingredient' }),
    )

    expect(await screen.findByText('smoked paprika')).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    )
  })

  it('reports a name the catalog already holds', async () => {
    server.use(
      createIngredientHandler(() =>
        createIngredientHandlerResponse409({
          type: 'urn:solocooking:error:ingredient-already-exists',
          detail: 'Ingredient [sea salt] already exists.',
        }),
      ),
    )
    renderPage()
    await screen.findByText('black pepper')

    await typeSearch('Sea Salt')
    await userEvent.click(
      await screen.findByRole('button', { name: 'Add sea salt' }),
    )
    await userEvent.click(
      await screen.findByRole('button', { name: 'Add ingredient' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'That name is already taken.',
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('shows the reason the server gives for a rejected name', async () => {
    server.use(
      createIngredientHandler(() =>
        createIngredientHandlerResponse400({
          status: 400,
          errors: { name: 'Digits are not allowed.' },
        }),
      ),
    )
    renderPage()
    await screen.findByText('black pepper')

    await userEvent.click(
      screen.getByRole('button', { name: 'New ingredient' }),
    )
    await userEvent.type(await screen.findByLabelText('Name'), 'e621')
    await userEvent.click(
      screen.getByRole('button', { name: 'Add ingredient' }),
    )

    expect(
      await screen.findByText('Digits are not allowed.'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveAccessibleDescription(
      'Digits are not allowed.',
    )
  })

  it('says that the catalog is empty', async () => {
    server.use(
      getIngredientsHandler({
        content: [],
        page: { number: 0, size: 30, totalElements: 0, totalPages: 0 },
      }),
    )
    renderPage()

    expect(await screen.findByText('The catalog is empty.')).toBeInTheDocument()
  })

  it('waits for the answer before saying that nothing matches', async () => {
    let isSecondSearchRequested = false
    server.use(
      searchIngredientsHandler(async ({ request }) => {
        if (new URL(request.url).searchParams.get('name') === 'yam') {
          isSecondSearchRequested = true
          await delay(300)
        }
        return searchIngredientsHandlerResponse200({
          content: [],
          page: { number: 0, size: 30, totalElements: 0, totalPages: 0 },
        })
      }),
    )
    renderPage()
    await screen.findByText('black pepper')

    await typeSearch('quince')
    await screen.findByText('Nothing matches “quince”.')
    await typeSearch('yam')
    await waitFor(() => expect(isSecondSearchRequested).toBe(true))

    expect(screen.queryByText('Nothing matches “yam”.')).not.toBeInTheDocument()
    expect(
      await screen.findByText('Nothing matches “yam”.'),
    ).toBeInTheDocument()
  })

  it('renames an ingredient from its tile', async () => {
    renderPage()

    await userEvent.click(
      await screen.findByRole('button', { name: 'olive oil' }),
    )
    await screen.findByRole('dialog')

    await replaceText(screen.getByLabelText('Name'), 'Extra Virgin Olive Oil')
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(
      await screen.findByText('extra virgin olive oil'),
    ).toBeInTheDocument()
  })

  it('deletes an ingredient after a confirmation step', async () => {
    renderPage()

    await userEvent.click(
      await screen.findByRole('button', { name: 'olive oil' }),
    )
    await screen.findByRole('dialog')

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
    await userEvent.click(
      screen.getByRole('button', { name: 'Confirm delete' }),
    )

    await waitFor(() =>
      expect(screen.queryByText('olive oil')).not.toBeInTheDocument(),
    )
  })

  it('rolls back an optimistic delete blocked by a recipe and reports why', async () => {
    server.use(
      deleteIngredientHandler(() =>
        deleteIngredientHandlerResponse409({
          type: 'urn:solocooking:error:ingredient-in-use',
          detail:
            'Ingredient cannot be deleted because it is used by a recipe.',
        }),
      ),
    )
    renderPage()

    await userEvent.click(
      await screen.findByRole('button', { name: 'olive oil' }),
    )
    await screen.findByRole('dialog')

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
    await userEvent.click(
      screen.getByRole('button', { name: 'Confirm delete' }),
    )

    expect(
      await screen.findByText(
        'A recipe uses this ingredient, so it cannot be deleted.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('olive oil')).toBeInTheDocument()
  })

  it('falls back to neutral wording for an unrecognized conflict', async () => {
    server.use(
      deleteIngredientHandler(() =>
        deleteIngredientHandlerResponse409({
          type: 'urn:solocooking:error:something-new',
          detail: 'nope',
        }),
      ),
    )
    renderPage()

    await userEvent.click(
      await screen.findByRole('button', { name: 'olive oil' }),
    )
    await screen.findByRole('dialog')

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
    await userEvent.click(
      screen.getByRole('button', { name: 'Confirm delete' }),
    )

    expect(
      await screen.findByText(
        'That change conflicts with what the server already holds.',
      ),
    ).toBeInTheDocument()
  })

  it('steps back to a populated page when the last row of a page is deleted', async () => {
    let rows = [
      { id: 'a', name: 'salt' },
      { id: 'b', name: 'sugar' },
    ]
    const size = 1
    server.use(
      getIngredientsHandler(({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page') ?? 0)
        return getIngredientsHandlerResponse200({
          content: rows.slice(page * size, page * size + size),
          page: {
            number: page,
            size,
            totalElements: rows.length,
            totalPages: Math.max(1, Math.ceil(rows.length / size)),
          },
        })
      }),
      deleteIngredientHandler(({ params }) => {
        rows = rows.filter((row) => row.id !== params.ingredientId)
        return deleteIngredientHandlerResponse204()
      }),
    )
    renderPage()

    await userEvent.click(await screen.findByRole('button', { name: 'Next' }))
    await userEvent.click(await screen.findByRole('button', { name: 'sugar' }))
    await screen.findByRole('dialog')
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
    await userEvent.click(
      screen.getByRole('button', { name: 'Confirm delete' }),
    )

    expect(await screen.findByText('salt')).toBeInTheDocument()
    expect(screen.queryByText('The catalog is empty.')).not.toBeInTheDocument()
  })

  it('keeps the photo and unit fields marked as not yet stored', async () => {
    renderPage()
    await screen.findByText('black pepper')

    await userEvent.click(
      screen.getByRole('button', { name: 'New ingredient' }),
    )
    await screen.findByRole('dialog')

    expect(screen.getByLabelText('Name')).toHaveValue('')
    expect(screen.getAllByText('Soon')).toHaveLength(2)
  })

  it('shows a friendly error with retry when the catalog fails to load', async () => {
    server.use(
      getIngredientsHandler(() =>
        HttpResponse.json({ detail: 'boom' }, { status: 500 }),
      ),
    )
    renderPage()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(
      'The server ran into a problem. Please try again later.',
    )
    expect(
      screen.getByRole('button', { name: 'Try again' }),
    ).toBeInTheDocument()
  })
})
