/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { setupServer } from 'msw/node'
import { fakeBackend } from './handlers'

export const server = setupServer(...fakeBackend.handlers)
