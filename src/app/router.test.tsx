/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { openPage } from '@/test/openPage'

describe('routes', () => {
  it.each([
    ['/', 'SoloCooking', 'Home'],
    ['/recipes', 'Recipes', 'Recipes'],
    ['/recipes/new', 'New recipe', 'New recipe'],
    ['/recipes/some-id', 'Recipe detail', 'Recipe'],
    ['/ingredients', 'Ingredients', 'Ingredients'],
    ['/nowhere', 'Page not found', 'Not found'],
  ])('%s shows "%s"', async (path, heading, title) => {
    await openPage(path)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(heading)
    expect(document.title).toBe(`${title} · SoloCooking`)
    expect(screen.getAllByRole('main')).toHaveLength(1)
  })

  it.each([
    ['/recipes', ['Recipes']],
    ['/nowhere', []],
  ])('%s marks only its own link as current', async (path, expected) => {
    await openPage(path)

    const current = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page')
      .map((link) => link.textContent)
    expect(current).toEqual(expected)
  })

  it('opens a recipe from the list', async () => {
    await openPage('/recipes')

    await userEvent.click(await screen.findByRole('link', { name: /Pancakes/ }))

    expect(
      await screen.findByText('11111111-1111-1111-1111-111111111111'),
    ).toBeInTheDocument()
  })
})
