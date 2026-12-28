/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useEffect, useRef, useState } from 'react'
import { useMatches, useRouterState } from '@tanstack/react-router'

export function usePageAnnouncement() {
  const title = useMatches().at(-1)?.staticData.title
  const shownPath = useRouterState({
    select: (state) => state.resolvedLocation?.pathname,
  })
  const mainRef = useRef<HTMLElement>(null)
  const previousPath = useRef(shownPath)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    document.title = title ? `${title} · SoloCooking` : 'SoloCooking'
  }, [title])

  useEffect(() => {
    const isPageChange =
      previousPath.current !== undefined && previousPath.current !== shownPath
    previousPath.current = shownPath
    if (isPageChange) {
      mainRef.current?.focus()
      setAnnouncement(title ?? 'Page changed')
    }
  }, [shownPath, title])

  return { mainRef, announcement }
}
