/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { Flame } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/ui/button'

interface EmbersToggleProps {
  enabled: boolean
  onToggle: () => void
}

export function EmbersToggle({ enabled, onToggle }: EmbersToggleProps) {
  const { t } = useTranslation()

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-pressed={enabled}
      aria-label={t(enabled ? 'shell.turnEmbersOff' : 'shell.turnEmbersOn')}
      onClick={onToggle}
    >
      <Flame className={enabled ? 'text-primary' : 'text-muted-foreground'} />
    </Button>
  )
}
