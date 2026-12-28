/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { BookOpen, Carrot, CookingPot, ScrollText } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card'
import { PageSection } from '@/shared/components/PageSection'
import { SearchField } from '@/shared/components/SearchField'
import { Badge } from '@/shared/components/ui/badge'
import { APP_NAME } from '@/shared/lib/appName'

const mockRecentRecipes = [
  { id: 'pancakes', rank: 'B' },
  { id: 'tomatoSoup', rank: 'A' },
  { id: 'garlicNaan', rank: 'S' },
] as const

function RankBadge({ rank }: { rank: string }) {
  const { t } = useTranslation()
  return (
    <span
      title={t('home.difficultyRank')}
      className={
        rank === 'S'
          ? 'inline-flex size-8 items-center justify-center rounded-md border-2 border-highlight-foreground/50 text-lg font-black text-highlight-foreground'
          : 'inline-flex size-8 items-center justify-center rounded-md border-2 border-primary/50 text-lg font-black text-primary'
      }
    >
      {rank}
    </span>
  )
}

function SearchPlaceholder() {
  const { t } = useTranslation()
  return (
    <SearchField
      disabled
      aria-label={t('home.searchLabel')}
      placeholder={t('home.searchPlaceholder')}
      className="mx-auto w-full max-w-lg"
    >
      <Badge className="absolute top-1/2 right-3 -translate-y-1/2">
        {t('common.soon')}
      </Badge>
    </SearchField>
  )
}

function DailyQuestCard() {
  const { t } = useTranslation()
  return (
    <Card className="relative mx-auto max-w-md overflow-hidden border-primary/60 bg-gradient-to-b from-primary/15 to-card shadow-[0_0_32px_-12px_var(--color-primary),var(--card-shadow)]">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent"
      />
      <CardContent className="flex flex-col items-center gap-3 text-center">
        <p className="flex items-center gap-2 text-xs font-semibold tracking-widest text-primary uppercase">
          <ScrollText aria-hidden className="size-4" />
          {t('home.quest.title')}
        </p>
        <p className="text-2xl font-bold tracking-tight">
          {t('home.quest.goal')}
        </p>
        <p className="text-sm text-muted-foreground">
          {t('home.quest.description')}
        </p>
        <div className="flex items-center gap-4 text-xs">
          <Badge className="px-2.5 font-semibold">
            {t('home.quest.reward')}
          </Badge>
          <span className="text-muted-foreground">
            {t('home.quest.progress')}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}

function StatsRow() {
  const { t } = useTranslation()
  return (
    <div className="flex justify-center gap-8 text-sm text-muted-foreground">
      <span className="flex items-center gap-2">
        <BookOpen aria-hidden className="size-4 text-primary" />
        {t('home.recipeCount')}
      </span>
      <span className="flex items-center gap-2">
        <Carrot aria-hidden className="size-4 text-primary" />
        {t('home.ingredientCount')}
      </span>
    </div>
  )
}

function RecentRecipes() {
  const { t } = useTranslation()
  return (
    <div className="text-left">
      <h2 className="mb-4 text-center text-xl font-semibold tracking-tight">
        {t('home.recentRecipes')}
      </h2>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {mockRecentRecipes.map((recipe) => (
          <li key={recipe.id}>
            <Link to="/recipes" className="block h-full">
              <Card className="h-full transition-colors hover:border-ring">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between gap-2">
                    {t(`home.recent.${recipe.id}.name`)}
                    <RankBadge rank={recipe.rank} />
                  </CardTitle>
                  <CardDescription>
                    {t(`home.recent.${recipe.id}.description`)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">
                  {t('home.updatedRecently')}
                </CardContent>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function HomePage() {
  const { t } = useTranslation()
  return (
    <PageSection className="py-16 text-center">
      <CookingPot
        aria-hidden
        className="mx-auto mb-6 size-14 text-brand"
        strokeWidth={1.5}
      />
      <h1 className="mb-4 text-5xl font-semibold tracking-tight sm:text-6xl">
        {APP_NAME}
      </h1>
      <p className="mx-auto mb-10 max-w-xl text-xl text-muted-foreground">
        {t('home.tagline')}
      </p>
      <div className="mb-12 flex flex-wrap justify-center gap-4">
        <Button asChild size="lg" className="h-12 px-8 text-base">
          <Link to="/recipes">{t('home.browseRecipes')}</Link>
        </Button>
        <Button
          asChild
          variant="outline"
          size="lg"
          className="h-12 px-8 text-base"
        >
          <Link to="/ingredients">{t('home.browseIngredients')}</Link>
        </Button>
      </div>
      <div className="flex flex-col gap-10">
        <SearchPlaceholder />
        <DailyQuestCard />
        <StatsRow />
        <RecentRecipes />
      </div>
    </PageSection>
  )
}
