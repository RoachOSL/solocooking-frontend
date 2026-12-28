/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { isAxiosError } from 'axios'
import { ResponseError } from './__generated__/.kubb/client'

export class AppError extends Error {
  readonly status?: number
  readonly type?: string
  // Per-field validation messages from a 400 ProblemDetail, keyed by request
  // field. A form maps these onto its inputs; other callers ignore them.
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

// Both entries below are 409; the ProblemDetail `type` URN is what tells them
// apart. Matching on `detail` prose would break on a wording change, and
// matching on the call site goes stale once an operation gains a second reason
// to conflict.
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

// Reads the `errors` map off a BadRequestProblemDetail. Returns undefined when
// absent or empty, so callers can treat "no field errors" as one condition.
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
    // 400 carries a field map on validation failures; keep the generic summary
    // and let the caller render the per-field text.
    return new AppError(
      'The request could not be completed.',
      status,
      type,
      status === 400 ? problemFieldErrors(data) : undefined,
    )
  }

  return new AppError('Something went wrong. Please try again.')
}
