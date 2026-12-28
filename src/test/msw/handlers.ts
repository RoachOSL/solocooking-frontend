/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { createFakeBackend } from '@/mocks/fakeBackend'
import {
  createIngredientDTO,
  createRecipeSummaryDTO,
} from '@/shared/lib/api/__generated__/mocks'

export const fakeBackend = createFakeBackend({
  recipes: [
    createRecipeSummaryDTO({
      id: '11111111-1111-1111-1111-111111111111',
      name: 'Pancakes',
    }),
    createRecipeSummaryDTO({ name: 'Tomato Soup' }),
  ],
  ingredients: [
    createIngredientDTO({
      id: '33333333-3333-3333-3333-333333333333',
      name: 'black pepper',
    }),
    createIngredientDTO({
      id: '44444444-4444-4444-4444-444444444444',
      name: 'bell pepper',
    }),
    createIngredientDTO({
      id: '55555555-5555-5555-5555-555555555555',
      name: 'olive oil',
    }),
  ],
})
