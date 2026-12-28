/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { PageSection } from '@/shared/components/PageSection'

interface RouteErrorPageProps {
  problem: 'pageFailed' | 'pageMissing'
}

export function RouteErrorPage({ problem }: RouteErrorPageProps) {
  const { t } = useTranslation()

  return (
    <PageSection role="alert">
      <h1 className="mb-2 text-3xl font-semibold tracking-tight">
        {t(`routeError.${problem}.title`)}
      </h1>
      <p className="mb-6 text-muted-foreground">
        {t(`routeError.${problem}.description`)}
      </p>
      <Link to="/" className="underline underline-offset-4">
        {t('routeError.backToHome')}
      </Link>
    </PageSection>
  )
}
