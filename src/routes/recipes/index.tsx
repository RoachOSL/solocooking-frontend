/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { createFileRoute } from '@tanstack/react-router'
import { RecipeListPage } from '@/features/recipes/components/RecipeListPage'

export const Route = createFileRoute('/recipes/')({
  component: RecipeListPage,
  staticData: { title: 'recipes' },
})
