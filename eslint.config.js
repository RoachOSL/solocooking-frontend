import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import licenseHeader from 'eslint-plugin-license-header'
import tseslint from 'typescript-eslint'
import eslintConfigPrettier from 'eslint-config-prettier'
import { defineConfig, globalIgnores } from 'eslint/config'

const LICENSE_HEADER = [
  '/*',
  ' * Copyright (c) 2026 dev.soloprogramming',
  ' */',
]

const HIGHER_LAYERS = ['**/features/**', '**/app/**', '**/routes/**']
const FEATURE_MESSAGE =
  'A feature must not depend on another feature, the app or a route.'

function forbidImports(files, group, message) {
  return {
    files,
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group, message }] }],
    },
  }
}

export default defineConfig([
  globalIgnores([
    'dist',
    'src/routeTree.gen.ts',
    'src/shared/lib/api/__generated__',
  ]),
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      'license-header': licenseHeader,
    },
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      eslintConfigPrettier,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      'license-header/header': ['error', LICENSE_HEADER],
    },
  },
  {
    // shadcn/ui primitives co-locate component + variants by design.
    files: ['src/shared/components/ui/**/*.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
  forbidImports(
    ['src/shared/**/*.{ts,tsx}'],
    HIGHER_LAYERS,
    'Shared code must not depend on a feature, the app or a route.',
  ),
  forbidImports(
    ['src/features/*/*/**/*.{ts,tsx}'],
    [...HIGHER_LAYERS, '../../**'],
    FEATURE_MESSAGE,
  ),
  forbidImports(
    ['src/features/*/*.{ts,tsx}'],
    [...HIGHER_LAYERS, '../**'],
    FEATURE_MESSAGE,
  ),
])
