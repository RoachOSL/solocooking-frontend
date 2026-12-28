/*
 * Copyright (c) 2026 dev.soloprogramming
 */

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
