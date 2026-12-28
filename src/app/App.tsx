/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useEffect, useRef, useState } from 'react'
import {
  Link,
  Outlet,
  useMatches,
  useRouterState,
} from '@tanstack/react-router'
import { PAGE_CONTAINER } from '@/shared/components/PageSection'
import { Badge } from '@/shared/components/ui/badge'
import { Toaster } from '@/shared/components/ui/sonner'
import { cn } from '@/shared/lib/utils'
import { GlobalLoadingBar } from './GlobalLoadingBar'
import { CookEasterEgg } from './theme/CookEasterEgg'
import { Embers } from './theme/Embers'
import { EmbersToggle } from './theme/EmbersToggle'
import {
  applyPalette,
  DEFAULT_PALETTE,
  EMBER_PRESETS,
  readPalette,
  supportsLight,
  type PaletteValue,
} from './theme/palettes'
import { ThemeToggle } from './theme/ThemeToggle'
import { useTheme } from './theme/useTheme'

const NAV_LINK = {
  className: 'text-sm transition-colors',
  activeProps: { className: 'font-medium text-foreground' },
  inactiveProps: { className: 'text-muted-foreground hover:text-foreground' },
}

const EXACT = { exact: true }

export function App() {
  // index.html already applied the stored palette; this only mirrors it.
  const [palette, setPalette] = useState<PaletteValue>(readPalette)
  const { theme, setTheme } = useTheme()
  const [embersEnabled, setEmbersEnabled] = useState(
    () => localStorage.getItem('embers') !== 'off',
  )
  const embers = EMBER_PRESETS[palette]

  const title = useMatches().at(-1)?.staticData.title
  const shownPath = useRouterState({
    select: (state) => state.resolvedLocation?.pathname,
  })
  const mainRef = useRef<HTMLElement>(null)
  const [announcement, setAnnouncement] = useState('')
  const previousPath = useRef(shownPath)

  useEffect(() => {
    document.title = title ? `${title} · SoloCooking` : 'SoloCooking'
  }, [title])

  // No browser cue on a client-side route change: move focus and announce it.
  useEffect(() => {
    const isPageChange =
      previousPath.current !== undefined && previousPath.current !== shownPath
    previousPath.current = shownPath
    if (isPageChange) {
      mainRef.current?.focus()
      setAnnouncement(title ?? 'Page changed')
    }
  }, [shownPath, title])

  function changePalette(next: PaletteValue) {
    applyPalette(next)
    setPalette(next)
  }

  // There is no palette picker; the pot is the only way in and out.
  function togglePalette() {
    const next: PaletteValue =
      palette === 'ember' ? 'soloCookingSystem' : DEFAULT_PALETTE
    changePalette(next)
    if (!supportsLight(next)) {
      setTheme('dark')
    }
  }

  // Going light drops a palette that has no light mode, rather than leaving the
  // page on tokens that do not exist.
  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    if (next === 'light' && !supportsLight(palette)) {
      changePalette(DEFAULT_PALETTE)
    }
  }

  function toggleEmbers() {
    const next = !embersEnabled
    localStorage.setItem('embers', next ? 'on' : 'off')
    setEmbersEnabled(next)
  }

  return (
    <div className="relative flex min-h-svh flex-col bg-background text-foreground">
      <Embers
        density={embersEnabled ? embers.density : 'off'}
        colorMode={embers.colorMode}
      />
      <header className="relative z-10 border-b">
        <nav
          className={cn(
            PAGE_CONTAINER,
            'flex flex-wrap items-center gap-x-4 gap-y-2 py-4',
          )}
        >
          <span className="flex items-center gap-2">
            <CookEasterEgg onCook={togglePalette} />
            <Link to="/" className="text-lg font-bold">
              SoloCooking
            </Link>
          </span>
          <Link to="/" activeOptions={EXACT} {...NAV_LINK}>
            Home
          </Link>
          <Link to="/recipes" {...NAV_LINK}>
            Recipes
          </Link>
          <Link to="/ingredients" {...NAV_LINK}>
            Ingredients
          </Link>
          <div className="ml-auto flex items-center gap-2">
            {/* Mock chef level until progression exists. */}
            <Badge>Chef Lv. 3</Badge>
            <EmbersToggle enabled={embersEnabled} onToggle={toggleEmbers} />
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>
        </nav>
        <GlobalLoadingBar />
      </header>
      {/* pb-24 keeps the last block clear of the glow below. */}
      <main
        ref={mainRef}
        tabIndex={-1}
        className="relative z-10 flex-1 pb-24 outline-none"
      >
        <Outlet />
      </main>
      {/* Anchored to the shell rather than the viewport, so it sits at the foot
          of the page instead of following the scroll. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-48 bg-[radial-gradient(ellipse_at_bottom,color-mix(in_oklab,var(--color-primary)_16%,transparent),transparent_72%)]"
      />
      <Toaster theme={theme} />
      <div aria-live="polite" aria-atomic className="sr-only">
        {announcement}
      </div>
    </div>
  )
}
