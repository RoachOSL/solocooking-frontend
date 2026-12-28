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

const TEXT = '[value=/\\p{L}/u]'
const TEXT_ATTRIBUTES =
  'JSXAttribute[name.name=/^(aria-label|alt|title|placeholder|label|hint|description|message)$/]'
const SHOWN_VALUES = `:matches(${TEXT_ATTRIBUTES}, JSXElement, JSXFragment) > JSXExpressionContainer`

const HARDCODED_TEXTS = [
  `JSXText${TEXT}`,
  `${TEXT_ATTRIBUTES} > Literal${TEXT}:not([value=/^https?:/])`,
  `${SHOWN_VALUES} > Literal${TEXT}`,
  `${SHOWN_VALUES} > :matches(ConditionalExpression, LogicalExpression) > Literal${TEXT}`,
  `${SHOWN_VALUES} > TemplateLiteral > TemplateElement[value.raw=/\\p{L}/u]`,
  `${SHOWN_VALUES} > ConditionalExpression > TemplateLiteral > TemplateElement[value.raw=/\\p{L}/u]`,
]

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
    'dist-demo',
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
    files: ['src/shared/components/ui/**/*.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    files: ['src/**/*.tsx'],
    ignores: ['src/**/*.test.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...HARDCODED_TEXTS.map((selector) => ({
          selector,
          message: 'Put the text in src/shared/i18n and show it with t().',
        })),
      ],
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
