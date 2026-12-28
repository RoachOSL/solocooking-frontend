/*
 * Copyright (c) 2026 dev.soloprogramming
 */

export const PAGE_SIZE = 30

export const CARD_GRID =
  'grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'

export const SKELETON_COUNT = PAGE_SIZE

export function skeletonVisibility(index: number) {
  if (index < 6) {
    return ''
  }
  if (index < 8) {
    return 'hidden sm:flex'
  }
  if (index < 12) {
    return 'hidden lg:flex'
  }
  return 'hidden xl:flex'
}

export const SKELETON_WIDTHS = [
  'w-24',
  'w-32',
  'w-20',
  'w-28',
  'w-36',
  'w-24',
  'w-32',
]
