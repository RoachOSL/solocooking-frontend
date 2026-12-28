/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { Link, Outlet } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { PAGE_CONTAINER } from '@/shared/components/PageSection'
import { Badge } from '@/shared/components/ui/badge'
import { Toaster } from '@/shared/components/ui/sonner'
import { APP_NAME } from '@/shared/lib/appName'
import { cn } from '@/shared/lib/utils'
import { GlobalLoadingBar } from './GlobalLoadingBar'
import { LanguageToggle } from './LanguageToggle'
import { CookEasterEgg } from './theme/CookEasterEgg'
import { Embers } from './theme/Embers'
import { EmbersToggle } from './theme/EmbersToggle'
import { ThemeToggle } from './theme/ThemeToggle'
import { useAppearance } from './theme/useAppearance'
import { usePageAnnouncement } from './usePageAnnouncement'

const NAV_LINK = {
  className: 'text-sm transition-colors',
  activeProps: { className: 'font-medium text-foreground' },
  inactiveProps: { className: 'text-muted-foreground hover:text-foreground' },
}

const EXACT = { exact: true }

export function App() {
  const { t } = useTranslation()
  const appearance = useAppearance()
  const { mainRef, announcement } = usePageAnnouncement()

  return (
    <div className="relative flex min-h-svh flex-col bg-background text-foreground">
      {appearance.areEmbersEnabled && (
        <Embers colorMode={appearance.emberColorMode} />
      )}
      <header className="relative z-10 border-b">
        <nav
          className={cn(
            PAGE_CONTAINER,
            'flex flex-wrap items-center gap-x-4 gap-y-2 py-4',
          )}
        >
          <span className="flex items-center gap-2">
            <CookEasterEgg onCook={appearance.togglePalette} />
            <Link to="/" className="text-lg font-bold">
              {APP_NAME}
            </Link>
          </span>
          <Link to="/" activeOptions={EXACT} {...NAV_LINK}>
            {t('pageTitle.home')}
          </Link>
          <Link to="/recipes" {...NAV_LINK}>
            {t('pageTitle.recipes')}
          </Link>
          <Link to="/ingredients" {...NAV_LINK}>
            {t('pageTitle.ingredients')}
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <Badge>{t('shell.chefLevel')}</Badge>
            <LanguageToggle />
            <EmbersToggle
              enabled={appearance.areEmbersEnabled}
              onToggle={appearance.toggleEmbers}
            />
            <ThemeToggle
              theme={appearance.theme}
              onToggle={appearance.toggleTheme}
            />
          </div>
        </nav>
        <GlobalLoadingBar />
      </header>
      <main
        ref={mainRef}
        tabIndex={-1}
        className="relative z-10 flex-1 pb-24 outline-none"
      >
        <Outlet />
      </main>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-48 bg-[radial-gradient(ellipse_at_bottom,color-mix(in_oklab,var(--color-primary)_16%,transparent),transparent_72%)]"
      />
      <Toaster
        theme={appearance.theme}
        containerAriaLabel={t('common.notifications')}
      />
      <div aria-live="polite" aria-atomic className="sr-only">
        {announcement}
      </div>
    </div>
  )
}
