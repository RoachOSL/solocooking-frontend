/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { fireEvent, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { openPage } from '@/test/openPage'

// Palette and theme are paired: soloCookingSystem has no light mode, so
// entering it forces dark and going light drops it. Break the pairing and the
// app reaches a state whose tokens do not exist in src/index.css.

function setAppearance(palette: string, theme: 'light' | 'dark') {
  localStorage.setItem('palette', palette)
  localStorage.setItem('theme', theme)
  document.documentElement.dataset.palette = palette
  document.documentElement.classList.toggle('dark', theme === 'dark')
}

const root = document.documentElement
const pot = () => screen.getByRole('button', { name: 'COOK' })

describe('palette and theme pairing', () => {
  beforeEach(() => {
    localStorage.clear()
    root.classList.remove('dark')
    root.dataset.palette = 'ember'
  })

  it('the pot enters the system palette and forces dark', async () => {
    setAppearance('ember', 'light')
    await openPage('/')

    fireEvent.click(pot())

    expect(root.dataset.palette).toBe('soloCookingSystem')
    expect(root.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('theme')).toBe('dark')
  })

  it('the pot returns to ember and leaves the theme alone', async () => {
    setAppearance('soloCookingSystem', 'dark')
    await openPage('/')

    fireEvent.click(pot())

    expect(root.dataset.palette).toBe('ember')
    expect(root.classList.contains('dark')).toBe(true)
  })

  it('switching to light drops the system palette', async () => {
    setAppearance('soloCookingSystem', 'dark')
    await openPage('/')

    fireEvent.click(
      screen.getByRole('button', { name: 'Switch to light mode' }),
    )

    expect(root.dataset.palette).toBe('ember')
    expect(root.classList.contains('dark')).toBe(false)
    expect(localStorage.getItem('palette')).toBe('ember')
  })

  it('switching to dark keeps the current palette', async () => {
    setAppearance('ember', 'light')
    await openPage('/')

    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }))

    expect(root.dataset.palette).toBe('ember')
    expect(root.classList.contains('dark')).toBe(true)
  })
})
