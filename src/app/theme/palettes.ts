/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import type { EmberColorMode } from './Embers'

export type PaletteValue = 'ember' | 'soloCookingSystem'

export const PALETTE_VALUES: PaletteValue[] = ['ember', 'soloCookingSystem']

export const DEFAULT_PALETTE: PaletteValue = 'ember'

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
  return isPaletteValue(stored) ? stored : DEFAULT_PALETTE
}

export function applyPalette(palette: PaletteValue) {
  localStorage.setItem('palette', palette)
  document.documentElement.dataset.palette = palette
}
