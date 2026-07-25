/*
 * Copyright (c) 2026 dev.soloprogramming
 */

// Measurement units offered across the app. The ingredient dialog uses them for
// a default-unit hint; the recipe form uses them per ingredient row. One list
// so the two never drift.
export const UNITS = [
  'g',
  'kg',
  'ml',
  'l',
  'tsp',
  'tbsp',
  'cup',
  'piece',
  'pinch',
] as const

export type Unit = (typeof UNITS)[number]
