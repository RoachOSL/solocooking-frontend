/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/ui/button'
import { chooseLanguage } from '@/shared/i18n/i18n'

export function LanguageToggle() {
  const { t, i18n } = useTranslation()
  const otherLanguage = i18n.language === 'pl' ? 'en' : 'pl'

  return (
    <Button
      variant="ghost"
      size="icon"
      lang={otherLanguage}
      aria-label={t('shell.switchLanguage')}
      onClick={() => chooseLanguage(otherLanguage)}
    >
      {otherLanguage.toUpperCase()}
    </Button>
  )
}
