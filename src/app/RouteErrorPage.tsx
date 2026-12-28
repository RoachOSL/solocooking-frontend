/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { Link } from '@tanstack/react-router'
import { PageSection } from '@/shared/components/PageSection'

const TEXTS = {
  pageFailed: {
    title: 'Something went wrong',
    description:
      'An unexpected error occurred. Try going back to the home page.',
  },
  pageMissing: {
    title: 'Page not found',
    description: 'The page you are looking for does not exist.',
  },
}

interface RouteErrorPageProps {
  problem: keyof typeof TEXTS
}

export function RouteErrorPage({ problem }: RouteErrorPageProps) {
  const { title, description } = TEXTS[problem]

  return (
    <PageSection role="alert">
      <h1 className="mb-2 text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mb-6 text-muted-foreground">{description}</p>
      <Link to="/" className="underline underline-offset-4">
        Back to home
      </Link>
    </PageSection>
  )
}
