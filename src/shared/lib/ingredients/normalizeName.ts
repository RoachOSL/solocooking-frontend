/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { createIngredientRequestSchema } from '@/shared/lib/api/__generated__/zod'

export const INGREDIENT_NAME_MAX_LENGTH =
  createIngredientRequestSchema.shape.name.maxLength ?? undefined

export function normalizeName(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, ' ')
}
