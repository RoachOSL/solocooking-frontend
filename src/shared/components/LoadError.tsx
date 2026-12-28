/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/ui/button'

interface LoadErrorProps {
  message: string
  onRetry: () => void
}

export function LoadError({ message, onRetry }: LoadErrorProps) {
  const { t } = useTranslation()

  return (
    <div role="alert" className="space-y-3">
      <p className="text-destructive">{message}</p>
      <Button type="button" variant="outline" onClick={onRetry}>
        {t('common.tryAgain')}
      </Button>
    </div>
  )
}
