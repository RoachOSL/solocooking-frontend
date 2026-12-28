/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '@/test/msw/server'
import { getIngredients } from '../__generated__/clients'
import { getIngredientsHandler } from '../__generated__/handlers'
import '../client'

async function failWith(response: () => Response) {
  server.use(getIngredientsHandler(response))
  return getIngredients({}).then(
    () => expect.unreachable('the request should fail'),
    (error: unknown) => error,
  )
}

describe('api client', () => {
  it('reports an unreachable server', async () => {
    expect(await failWith(() => HttpResponse.error())).toMatchObject({
      name: 'AppError',
      message: 'Cannot reach the server. Check your connection and try again.',
      status: undefined,
    })
  })

  it('reads the type and the field errors of a problem+json answer', async () => {
    const error = await failWith(() =>
      HttpResponse.json(
        { type: 'about:blank', errors: { name: 'Too long.' } },
        {
          status: 400,
          headers: { 'Content-Type': 'application/problem+json' },
        },
      ),
    )

    expect(error).toMatchObject({
      name: 'AppError',
      status: 400,
      type: 'about:blank',
      fieldErrors: { name: 'Too long.' },
    })
  })

  it('reports a server problem when a proxy answers with HTML', async () => {
    const error = await failWith(() =>
      HttpResponse.html('<h1>Bad Gateway</h1>', { status: 502 }),
    )

    expect(error).toMatchObject({
      name: 'AppError',
      message: 'The server ran into a problem. Please try again later.',
      status: 502,
    })
  })
})
