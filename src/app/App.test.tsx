/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { openPage } from '@/test/openPage'

describe('route announcing', () => {
  beforeEach(() => localStorage.setItem('embers', 'off'))

  it('titles the document per route and moves focus to main on navigation', async () => {
    await openPage('/')
    await waitFor(() => expect(document.title).toBe('Home · SoloCooking'))

    await userEvent.click(screen.getByRole('link', { name: 'Ingredients' }))

    await waitFor(() =>
      expect(document.title).toBe('Ingredients · SoloCooking'),
    )
    await waitFor(() => expect(document.activeElement?.tagName).toBe('MAIN'))
    expect(
      screen.getByText('Ingredients', { selector: '[aria-live]' }),
    ).toBeInTheDocument()
  })
})

describe('language', () => {
  beforeEach(() => localStorage.setItem('embers', 'off'))
  afterEach(() => localStorage.clear())

  it('switches the page, its title and its language to Polish and back', async () => {
    await openPage('/ingredients')

    await userEvent.click(
      screen.getByRole('button', { name: 'PL – przełącz na polski' }),
    )

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Składniki',
    )
    await waitFor(() => expect(document.title).toBe('Składniki · SoloCooking'))
    expect(document.documentElement.lang).toBe('pl')
    expect(localStorage.getItem('language')).toBe('pl')

    await userEvent.click(
      screen.getByRole('button', { name: 'EN – switch to English' }),
    )

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Ingredients',
    )
    expect(document.documentElement.lang).toBe('en')
  })
})
