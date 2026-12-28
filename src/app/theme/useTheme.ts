/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useState } from 'react'

export type Theme = 'light' | 'dark'

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  )

  function setTheme(next: Theme) {
    document.documentElement.classList.toggle('dark', next === 'dark')
    localStorage.setItem('theme', next)
    setThemeState(next)
  }

  return { theme, setTheme }
}
