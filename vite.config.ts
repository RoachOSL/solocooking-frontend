/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { defineConfig } from 'vitest/config'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { msw } from 'msw/vite'
import path from 'node:path'
import type { Plugin } from 'vite'

const DEMO_MODE = 'demo'
const DEMO_ONLY_MODULES = /\/src\/mocks\/|\/node_modules\/msw\//

function forbidDemoCode(): Plugin {
  return {
    name: 'forbid-demo-code',
    apply: (_, { command, mode }) => command === 'build' && mode !== DEMO_MODE,
    generateBundle(_, bundle) {
      const demoModules = Object.values(bundle)
        .flatMap((output) => (output.type === 'chunk' ? output.moduleIds : []))
        .filter((id) => DEMO_ONLY_MODULES.test(id.replaceAll('\\', '/')))
      if (demoModules.length > 0) {
        this.error(`Demo code in the build:\n${demoModules.join('\n')}`)
      }
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [
    tanstackRouter({ target: 'react', autoCodeSplitting: true }),
    react(),
    tailwindcss(),
    mode === DEMO_MODE && msw({ mode: 'worker-only' }),
    forbidDemoCode(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: './src/test/setup.ts',
    css: true,
  },
}))
