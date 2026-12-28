/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { adapterOas } from '@kubb/adapter-oas'
import { pluginAxios } from '@kubb/plugin-axios'
import { pluginFaker } from '@kubb/plugin-faker'
import { pluginMsw } from '@kubb/plugin-msw'
import { pluginReactQuery } from '@kubb/plugin-react-query'
import { pluginTs } from '@kubb/plugin-ts'
import { pluginZod } from '@kubb/plugin-zod'
import { defineConfig } from 'kubb'

export default defineConfig({
  input: './openapi.json',
  output: { path: './src/shared/lib/api/__generated__', clean: true },
  adapter: adapterOas({ integerType: 'number' }),
  plugins: [
    pluginTs({ enum: { type: 'literal' } }),
    pluginAxios(),
    pluginReactQuery(),
    pluginZod(),
    pluginFaker({ seed: 1, typeMode: 'schema' }),
    pluginMsw({ baseURL: '/api' }),
  ],
})
