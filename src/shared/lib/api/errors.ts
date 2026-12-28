/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { isAxiosError } from 'axios'
import type { en } from '@/shared/i18n/en'
import { i18n } from '@/shared/i18n/i18n'
import { ResponseError } from './__generated__/.kubb/client'

type ErrorTextKey = keyof typeof en.errors

export class AppError extends Error {
  readonly textKey: ErrorTextKey
  readonly status?: number
  readonly type?: string
  readonly fieldErrors?: Record<string, string>

  constructor(
    textKey: ErrorTextKey,
    status?: number,
    type?: string,
    fieldErrors?: Record<string, string>,
  ) {
    super()
    this.name = 'AppError'
    this.textKey = textKey
    this.status = status
    this.type = type
    this.fieldErrors = fieldErrors
  }

  override get message() {
    return i18n.t(`errors.${this.textKey}`)
  }
}

const TEXT_KEY_BY_TYPE: Record<string, ErrorTextKey> = {
  'urn:solocooking:error:ingredient-already-exists': 'ingredientAlreadyExists',
  'urn:solocooking:error:ingredient-in-use': 'ingredientInUse',
}

function problemType(data: unknown): string | undefined {
  if (typeof data !== 'object' || data === null) {
    return undefined
  }
  const { type } = data as { type?: unknown }
  return typeof type === 'string' ? type : undefined
}

function problemFieldErrors(data: unknown): Record<string, string> | undefined {
  if (typeof data !== 'object' || data === null) {
    return undefined
  }
  const { errors } = data as { errors?: unknown }
  if (typeof errors !== 'object' || errors === null) {
    return undefined
  }
  const fields: Record<string, string> = {}
  for (const [key, value] of Object.entries(errors)) {
    if (typeof value === 'string') {
      fields[key] = value
    }
  }
  return Object.keys(fields).length > 0 ? fields : undefined
}

export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error
  }

  if (isAxiosError(error)) {
    return new AppError('unreachable')
  }

  if (ResponseError.is(error)) {
    const { status, data } = error
    const type = problemType(data)
    const known = type ? TEXT_KEY_BY_TYPE[type] : undefined
    if (known) {
      return new AppError(known, status, type)
    }

    if (status === 404) {
      return new AppError('notFound', status, type)
    }
    if (status === 409) {
      return new AppError('conflict', status, type)
    }
    if (status >= 500) {
      return new AppError('serverFailed', status, type)
    }
    return new AppError(
      'rejected',
      status,
      type,
      status === 400 ? problemFieldErrors(data) : undefined,
    )
  }

  return new AppError('unexpected')
}
