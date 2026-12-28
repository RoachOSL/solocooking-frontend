/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/shared/components/ui/badge'

interface FieldControlProps {
  id: string
  'aria-invalid'?: true
  'aria-describedby'?: string
}

interface FieldProps {
  id: string
  label: string
  error?: string
  hint?: string
  isComingSoon?: boolean
  children: (controlProps: FieldControlProps) => ReactNode
}

export function Field({
  id,
  label,
  error,
  hint,
  isComingSoon = false,
  children,
}: FieldProps) {
  const { t } = useTranslation()
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const describedBy = [error && errorId, hint && hintId]
    .filter(Boolean)
    .join(' ')

  return (
    <div>
      <div className="mb-1.5 flex items-center gap-2">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        {isComingSoon && <Badge>{t('common.soon')}</Badge>}
      </div>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy || undefined,
      })}
      {hint && (
        <p id={hintId} className="mt-2 text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      <FormError id={errorId} message={error} />
    </div>
  )
}

export function FormError({ id, message }: { id?: string; message?: string }) {
  if (!message) {
    return null
  }
  return (
    <p id={id} role="alert" className="mt-1 text-sm text-destructive">
      {message}
    </p>
  )
}
