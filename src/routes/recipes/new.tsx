/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { createFileRoute } from '@tanstack/react-router'
import { RecipeFormPage } from '@/features/recipes/components/RecipeFormPage'

export const Route = createFileRoute('/recipes/new')({
  component: RecipeFormPage,
  staticData: { title: 'New recipe' },
})
