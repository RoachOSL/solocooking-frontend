/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import type { EmberColorMode } from './Embers'

// Lives in data-palette on <html>. Key and values must match the inline script
// in index.html, which applies the palette before first paint.
export type PaletteValue = 'ember' | 'soloCookingSystem'

export const PALETTE_VALUES: PaletteValue[] = ['ember', 'soloCookingSystem']

export const DEFAULT_PALETTE: PaletteValue = 'ember'

// soloCookingSystem is a night skin — its navy and neon lose all character on
// white — so entering it forces dark. src/index.css holds a block per entry.
export const PALETTE_MODES: Record<PaletteValue, ('light' | 'dark')[]> = {
  ember: ['light', 'dark'],
  soloCookingSystem: ['dark'],
}

export function supportsLight(palette: PaletteValue): boolean {
  return PALETTE_MODES[palette].includes('light')
}

export const EMBER_COLOR_MODES: Record<PaletteValue, EmberColorMode> = {
  ember: 'fire',
  soloCookingSystem: 'mana',
}

function isPaletteValue(value: string | null): value is PaletteValue {
  return PALETTE_VALUES.some((palette) => palette === value)
}

export function readPalette(): PaletteValue {
  const stored = localStorage.getItem('palette')
  // A stored value may name a palette dropped in the meantime.
  return isPaletteValue(stored) ? stored : DEFAULT_PALETTE
}

export function applyPalette(palette: PaletteValue) {
  localStorage.setItem('palette', palette)
  document.documentElement.dataset.palette = palette
}
