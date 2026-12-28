/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useState } from 'react'
import {
  applyPalette,
  DEFAULT_PALETTE,
  EMBER_COLOR_MODES,
  readPalette,
  supportsLight,
  type PaletteValue,
} from './palettes'
import { useTheme } from './useTheme'

export function useAppearance() {
  const [palette, setPalette] = useState<PaletteValue>(readPalette)
  const { theme, setTheme } = useTheme()
  const [areEmbersEnabled, setAreEmbersEnabled] = useState(
    () => localStorage.getItem('embers') !== 'off',
  )

  function changePalette(nextPalette: PaletteValue) {
    applyPalette(nextPalette)
    setPalette(nextPalette)
  }

  function togglePalette() {
    const nextPalette: PaletteValue =
      palette === 'ember' ? 'soloCookingSystem' : DEFAULT_PALETTE
    changePalette(nextPalette)
    if (!supportsLight(nextPalette)) {
      setTheme('dark')
    }
  }

  function toggleTheme() {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
    if (nextTheme === 'light' && !supportsLight(palette)) {
      changePalette(DEFAULT_PALETTE)
    }
  }

  function toggleEmbers() {
    const areNextEnabled = !areEmbersEnabled
    localStorage.setItem('embers', areNextEnabled ? 'on' : 'off')
    setAreEmbersEnabled(areNextEnabled)
  }

  return {
    theme,
    emberColorMode: EMBER_COLOR_MODES[palette],
    areEmbersEnabled,
    togglePalette,
    toggleTheme,
    toggleEmbers,
  }
}
