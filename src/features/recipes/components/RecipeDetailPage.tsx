/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { getRouteApi } from '@tanstack/react-router'
import { Trans, useTranslation } from 'react-i18next'
import { PageSection } from '@/shared/components/PageSection'

const route = getRouteApi('/recipes/$recipeId')

export function RecipeDetailPage() {
  const { t } = useTranslation()
  const { recipeId } = route.useParams()
  return (
    <PageSection>
      <h1 className="mb-4 text-3xl font-semibold tracking-tight">
        {t('recipes.detailTitle')}
      </h1>
      <p className="text-muted-foreground">
        <Trans
          i18nKey="recipes.detailComingSoon"
          values={{ recipeId }}
          components={{ code: <code /> }}
        />
      </p>
    </PageSection>
  )
}
