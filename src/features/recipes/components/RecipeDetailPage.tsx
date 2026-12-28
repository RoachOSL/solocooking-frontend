/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { getRouteApi } from '@tanstack/react-router'
import { PageSection } from '@/shared/components/PageSection'

const route = getRouteApi('/recipes/$recipeId')

export function RecipeDetailPage() {
  const { recipeId } = route.useParams()
  return (
    <PageSection>
      <h1 className="mb-4 text-3xl font-semibold tracking-tight">
        Recipe detail
      </h1>
      <p className="text-muted-foreground">
        Detail view for recipe <code>{recipeId}</code> — coming in a later
        iteration.
      </p>
    </PageSection>
  )
}
