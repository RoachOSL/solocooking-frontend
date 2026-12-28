/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppError } from '@/shared/lib/api/errors'
import { en } from './en'
import { chooseLanguage, formatDate, preferredLanguage } from './i18n'
import { pl } from './pl'

function placeholdersByKey(texts: object, path = ''): Record<string, string[]> {
  return Object.entries(texts).reduce<Record<string, string[]>>(
    (found, [key, value]) => {
      const fullKey = `${path}${key}`
      return typeof value === 'string'
        ? { ...found, [fullKey]: (value.match(/{{.+?}}|<.+?>/g) ?? []).sort() }
        : { ...found, ...placeholdersByKey(value, `${fullKey}.`) }
    },
    {},
  )
}

describe('preferredLanguage', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.restoreAllMocks())

  it.each([
    ['pl-PL', 'pl'],
    ['pl', 'pl'],
    ['en-GB', 'en'],
    ['de-DE', 'en'],
  ])('a browser in %s gets %s', (browserLanguage, expected) => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue(browserLanguage)

    expect(preferredLanguage()).toBe(expected)
  })

  it('puts the choice of the user before the browser', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('pl-PL')

    await chooseLanguage('en')

    expect(preferredLanguage()).toBe('en')
  })

  it('ignores a stored language that the application does not have', () => {
    localStorage.setItem('language', 'xx')

    expect(preferredLanguage()).toBe('en')
  })
})

describe('chosen language', () => {
  afterEach(() => localStorage.clear())

  it('words dates', async () => {
    const lateEvening = '2026-12-27T23:30:00Z'
    expect(formatDate(lateEvening)).toBe('December 28, 2026')

    await chooseLanguage('pl')

    expect(formatDate(lateEvening)).toBe('28 grudnia 2026')
  })

  it('rewords an error that happened before the change', async () => {
    const error = new AppError('ingredientAlreadyExists')
    expect(error.message).toBe('That name is already taken.')

    await chooseLanguage('pl')

    expect(error.message).toBe('Ta nazwa jest już zajęta.')
  })
})

it('the Polish texts have the same placeholders as the English ones', () => {
  expect(placeholdersByKey(pl)).toEqual(placeholdersByKey(en))
})
