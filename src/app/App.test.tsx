/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { openPage } from '@/test/openPage'

describe('route announcing', () => {
  // Embers off so the canvas/matchMedia path is skipped in jsdom.
  beforeEach(() => localStorage.setItem('embers', 'off'))

  it('titles the document per route and moves focus to main on navigation', async () => {
    await openPage('/')
    await waitFor(() => expect(document.title).toBe('Home · SoloCooking'))

    fireEvent.click(screen.getByRole('link', { name: 'Ingredients' }))

    await waitFor(() =>
      expect(document.title).toBe('Ingredients · SoloCooking'),
    )
    await waitFor(() => expect(document.activeElement?.tagName).toBe('MAIN'))
    expect(
      screen.getByText('Ingredients', { selector: '[aria-live]' }),
    ).toBeInTheDocument()
  })
})
