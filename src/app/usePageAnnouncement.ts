/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useEffect, useRef, useState } from 'react'
import { useMatches, useRouterState } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { APP_NAME } from '@/shared/lib/appName'

export function usePageAnnouncement() {
  const { t } = useTranslation()
  const titleKey = useMatches().at(-1)?.staticData.title
  const title = titleKey && t(`pageTitle.${titleKey}`)
  const shownPath = useRouterState({
    select: (state) => state.resolvedLocation?.pathname,
  })
  const mainRef = useRef<HTMLElement>(null)
  const previousPath = useRef(shownPath)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : APP_NAME
  }, [title])

  useEffect(() => {
    const isPageChange =
      previousPath.current !== undefined && previousPath.current !== shownPath
    previousPath.current = shownPath
    if (isPageChange) {
      mainRef.current?.focus()
      setAnnouncement(title ?? t('shell.pageChanged'))
    }
  }, [shownPath, title, t])

  return { mainRef, announcement }
}
