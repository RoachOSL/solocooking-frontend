/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { createFileRoute } from '@tanstack/react-router'
import { RecipeDetailPage } from '@/features/recipes/components/RecipeDetailPage'

export const Route = createFileRoute('/recipes/$recipeId')({
  component: RecipeDetailPage,
  staticData: { title: 'recipe' },
})
