/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { fireEvent, screen, waitFor } from '@testing-library/react'
import { delay, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import {
  createIngredientHandler,
  createIngredientHandlerResponse409,
  createRecipeHandler,
  createRecipeHandlerResponse201,
  createRecipeHandlerResponse400,
  createRecipeHandlerResponse404,
  searchIngredientsHandler,
} from '@/shared/lib/api/__generated__/handlers'
import { createRecipeDTO } from '@/shared/lib/api/__generated__/mocks'
import { REJECTED_RECIPE_NAME } from '@/test/msw/handlers'
import { server } from '@/test/msw/server'
import { openPage } from '@/test/openPage'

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
      createRecipeHandler(() => {
        posted = true
        return createRecipeHandlerResponse201(createRecipeDTO())
      }),
    )
    await openPage('/recipes/new')

    fireEvent.click(screen.getByRole('button', { name: 'Save recipe' }))

    expect(await screen.findByText('Name is required')).toBeInTheDocument()
    expect(posted).toBe(false)
  })

  it('posts the mapped request body on a valid submit', async () => {
    let body: unknown
    server.use(
      createRecipeHandler(async ({ request }) => {
        body = await request.json()
        return createRecipeHandlerResponse201(createRecipeDTO())
      }),
    )
    await openPage('/recipes/new')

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
    await openPage('/recipes/new')

    // The reserved name drives the seeded 400 with an `errors.name` message.
    await fillValidRecipe(REJECTED_RECIPE_NAME)
    fireEvent.click(screen.getByRole('button', { name: 'Save recipe' }))

    expect(
      await screen.findByText('That name is not allowed.'),
    ).toBeInTheDocument()
  })

  it('keeps the only section and ingredient non-removable', async () => {
    await openPage('/recipes/new')

    expect(
      screen.getByRole('button', { name: 'Remove section' }),
    ).toBeDisabled()
    expect(
      screen.getByRole('button', { name: 'Remove ingredient' }),
    ).toBeDisabled()
  })

  it('maps a nested server error onto the field of its row', async () => {
    server.use(
      createRecipeHandler(() =>
        createRecipeHandlerResponse400({
          status: 400,
          errors: { 'sections[0].ingredients[0].amount': 'Too much pepper.' },
        }),
      ),
    )
    await openPage('/recipes/new')

    await fillValidRecipe('Tomato pasta')
    fireEvent.click(screen.getByRole('button', { name: 'Save recipe' }))

    expect(await screen.findByText('Too much pepper.')).toBeInTheDocument()
    expect(screen.getByLabelText('Amount')).toHaveAccessibleDescription(
      'Too much pepper.',
    )
  })

  it('shows a server error of a field that the form does not have', async () => {
    server.use(
      createRecipeHandler(() =>
        createRecipeHandlerResponse400({
          status: 400,
          errors: { tags: 'Too many tags.' },
        }),
      ),
    )
    await openPage('/recipes/new')

    await fillValidRecipe('Tomato pasta')
    fireEvent.click(screen.getByRole('button', { name: 'Save recipe' }))

    expect(await screen.findByText('Too many tags.')).toBeInTheDocument()
  })

  it('explains that a picked ingredient has been deleted', async () => {
    server.use(createRecipeHandler(() => createRecipeHandlerResponse404({})))
    await openPage('/recipes/new')

    await fillValidRecipe('Tomato pasta')
    fireEvent.click(screen.getByRole('button', { name: 'Save recipe' }))

    expect(
      await screen.findByText(/One of the picked ingredients no longer exists/),
    ).toBeInTheDocument()
  })

  it('stays on the form while saving and opens the list afterwards', async () => {
    let isSaveRequested = false
    server.use(
      createRecipeHandler(async () => {
        isSaveRequested = true
        await delay(300)
        return createRecipeHandlerResponse201(createRecipeDTO())
      }),
    )
    await openPage('/recipes/new')

    await fillValidRecipe('Tomato pasta')
    fireEvent.click(screen.getByRole('button', { name: 'Save recipe' }))
    await waitFor(() => expect(isSaveRequested).toBe(true))
    fireEvent.click(screen.getByRole('link', { name: 'Ingredients' }))
    await delay(100)

    expect(
      screen.getByRole('heading', { level: 1, name: 'New recipe' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Recipes' }),
    ).toBeInTheDocument()
  })

  it('adds a missing ingredient from the picker and selects it', async () => {
    await openPage('/recipes/new')

    fireEvent.change(screen.getByLabelText('Ingredient'), {
      target: { value: 'Dill' },
    })
    fireEvent.click(await screen.findByRole('option', { name: 'Add “dill”' }))

    await waitFor(() =>
      expect(screen.getByLabelText('Ingredient')).toHaveValue('dill'),
    )
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('selects an ingredient with the keyboard', async () => {
    await openPage('/recipes/new')
    const picker = screen.getByLabelText('Ingredient')

    fireEvent.change(picker, { target: { value: 'olive' } })
    await waitFor(() =>
      expect(
        screen.queryByRole('option', { name: 'black pepper' }),
      ).not.toBeInTheDocument(),
    )
    await screen.findByRole('option', { name: 'olive oil' })
    fireEvent.keyDown(picker, { key: 'ArrowDown' })
    fireEvent.keyDown(picker, { key: 'Enter' })

    expect(picker).toHaveValue('olive oil')
  })

  it('says why the picker could not add an ingredient', async () => {
    server.use(
      createIngredientHandler(() =>
        createIngredientHandlerResponse409({
          type: 'urn:solocooking:error:ingredient-already-exists',
        }),
      ),
    )
    await openPage('/recipes/new')

    fireEvent.change(screen.getByLabelText('Ingredient'), {
      target: { value: 'dill' },
    })
    fireEvent.click(await screen.findByRole('option', { name: 'Add “dill”' }))

    expect(
      await screen.findByText('That name is already taken.'),
    ).toBeInTheDocument()
  })

  it('hides the results of the previous search while a failed one is retried', async () => {
    server.use(
      searchIngredientsHandler(() =>
        HttpResponse.json({ detail: 'boom' }, { status: 500 }),
      ),
    )
    await openPage('/recipes/new', { retry: 1 })
    const picker = screen.getByLabelText('Ingredient')
    fireEvent.focus(picker)
    await screen.findByRole('option', { name: 'black pepper' })

    fireEvent.change(picker, { target: { value: 'olive' } })

    expect(await screen.findByText('Still searching…')).toBeInTheDocument()
    expect(
      screen.queryByRole('option', { name: 'black pepper' }),
    ).not.toBeInTheDocument()
  })

  it('reports a failed ingredient search and repeats it on request', async () => {
    server.use(
      searchIngredientsHandler(() =>
        HttpResponse.json({ detail: 'boom' }, { status: 500 }),
      ),
    )
    await openPage('/recipes/new')

    fireEvent.change(screen.getByLabelText('Ingredient'), {
      target: { value: 'olive' },
    })

    expect(
      await screen.findByText(
        'The server ran into a problem. Please try again later.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByText('No matches.')).not.toBeInTheDocument()

    server.resetHandlers()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(
      await screen.findByRole('option', { name: 'olive oil' }),
    ).toBeInTheDocument()
  })
})
