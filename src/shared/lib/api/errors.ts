/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { isAxiosError } from 'axios'
import { ResponseError } from './__generated__/.kubb/client'

export class AppError extends Error {
  readonly status?: number
  readonly type?: string
  readonly fieldErrors?: Record<string, string>

  constructor(
    message: string,
    status?: number,
    type?: string,
    fieldErrors?: Record<string, string>,
  ) {
    super(message)
    this.name = 'AppError'
    this.status = status
    this.type = type
    this.fieldErrors = fieldErrors
  }
}

const MESSAGE_BY_TYPE: Record<string, string> = {
  'urn:solocooking:error:ingredient-already-exists':
    'That name is already taken.',
  'urn:solocooking:error:ingredient-in-use':
    'A recipe uses this ingredient, so it cannot be deleted.',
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
    return new AppError(
      'Cannot reach the server. Check your connection and try again.',
    )
  }

  if (ResponseError.is(error)) {
    const { status, data } = error
    const type = problemType(data)
    const known = type ? MESSAGE_BY_TYPE[type] : undefined
    if (known) {
      return new AppError(known, status, type)
    }

    if (status === 404) {
      return new AppError('The requested resource was not found.', status, type)
    }
    if (status === 409) {
      return new AppError(
        'That change conflicts with what the server already holds.',
        status,
        type,
      )
    }
    if (status >= 500) {
      return new AppError(
        'The server ran into a problem. Please try again later.',
        status,
        type,
      )
    }
    return new AppError(
      'The request could not be completed.',
      status,
      type,
      status === 400 ? problemFieldErrors(data) : undefined,
    )
  }

  return new AppError('Something went wrong. Please try again.')
}
