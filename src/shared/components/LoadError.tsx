/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { Button } from '@/shared/components/ui/button'

interface LoadErrorProps {
  message: string
  onRetry: () => void
}

export function LoadError({ message, onRetry }: LoadErrorProps) {
  return (
    <div role="alert" className="space-y-3">
      <p className="text-destructive">{message}</p>
      <Button type="button" variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}
