/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { createFileRoute } from '@tanstack/react-router'
import { IngredientListPage } from '@/features/ingredients/components/IngredientListPage'

export const Route = createFileRoute('/ingredients')({
  component: IngredientListPage,
  staticData: { title: 'ingredients' },
})
