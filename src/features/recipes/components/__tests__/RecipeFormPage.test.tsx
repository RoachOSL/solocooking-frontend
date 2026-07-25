/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { createQueryClient } from '@/shared/lib/api/queryClient'
import { Toaster } from '@/shared/components/ui/sonner'
import { server } from '@/test/msw/server'
import { REJECTED_RECIPE_NAME } from '@/test/msw/handlers'
import { RecipeFormPage } from '../RecipeFormPage'

function renderPage() {
  const queryClient = createQueryClient()
  queryClient.setDefaultOptions({ queries: { retry: false } })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <RecipeFormPage />
      </MemoryRouter>
      <Toaster />
    </QueryClientProvider>,
  )
}

function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

// Search the picker, wait for the option, and select it.
async function pickIngredient(name: string) {
  fireEvent.change(screen.getByLabelText('Ingredient'), {
    target: { value: name },
  })
  fireEvent.click(await screen.findByRole('option', { name: new RegExp(name) }))
}

// Fill every required field with a valid entry; `name` varies per test.
async function fillValidRecipe(name: string) {
  fill('Name', name)
  fill('Image URL (optional)', 'https://example.com/pasta.jpg')
  fill('Description', 'Weeknight staple')
  fill('Section 1', 'Base')
  await pickIngredient('black pepper')
  fill('Amount', '2')
  fill('Unit', 'g')
}

describe('RecipeFormPage', () => {
  it('blocks submit and shows field errors when the form is empty', async () => {
    let posted = false
    server.use(
      http.post('/api/recipes', () => {
        posted = true
        return new HttpResponse(null, { status: 201 })
      }),
    )
    renderPage()

    fireEvent.click(screen.getByRole('button', { name: 'Save recipe' }))

    expect(await screen.findByText('Name is required')).toBeInTheDocument()
    expect(posted).toBe(false)
  })

  it('posts the mapped request body on a valid submit', async () => {
    let body: unknown
    server.use(
      http.post('/api/recipes', async ({ request }) => {
        body = await request.json()
        return HttpResponse.json(
          {
            id: 'generated',
            name: 'Tomato pasta',
            imageUrl: 'https://example.com/pasta.jpg',
            description: 'Weeknight staple',
            createdAt: '2026-07-25T10:00:00Z',
            updatedAt: '2026-07-25T10:00:00Z',
          },
          { status: 201 },
        )
      }),
    )
    renderPage()

    await fillValidRecipe('Tomato pasta')
    fireEvent.click(screen.getByRole('button', { name: 'Save recipe' }))

    await waitFor(() =>
      expect(body).toEqual({
        name: 'Tomato pasta',
        imageUrl: 'https://example.com/pasta.jpg',
        description: 'Weeknight staple',
        sections: [
          {
            name: 'Base',
            ingredients: [
              {
                ingredientId: '33333333-3333-3333-3333-333333333333',
                amount: 2,
                unit: 'g',
              },
            ],
          },
        ],
      }),
    )
  })

  it('maps a 400 field error onto the matching input', async () => {
    renderPage()

    // The reserved name drives the seeded 400 with an `errors.name` message.
    await fillValidRecipe(REJECTED_RECIPE_NAME)
    fireEvent.click(screen.getByRole('button', { name: 'Save recipe' }))

    expect(
      await screen.findByText('That name is not allowed.'),
    ).toBeInTheDocument()
  })

  it('keeps the only section and ingredient non-removable', () => {
    renderPage()

    expect(
      screen.getByRole('button', { name: 'Remove section' }),
    ).toBeDisabled()
    expect(
      screen.getByRole('button', { name: 'Remove ingredient' }),
    ).toBeDisabled()
  })
})
