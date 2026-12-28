/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { client } from './__generated__/.kubb/client'
import { toAppError } from './errors'

client.setConfig({
  baseURL: '/api',
  headers: { Accept: 'application/json' },
  options: { timeout: 15_000 },
})

client.interceptors.error.use(toAppError)
