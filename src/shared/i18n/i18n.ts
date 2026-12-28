/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { en } from './en'
import { pl } from './pl'

export type Language = 'en' | 'pl'

const STORAGE_KEY = 'language'
const TIME_ZONE = 'Europe/Warsaw'

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation'
    resources: { translation: typeof en }
    strictInterpolationChecks: true
  }
}

export function preferredLanguage(): Language {
  const chosen = localStorage.getItem(STORAGE_KEY)
  if (chosen === 'en' || chosen === 'pl') {
    return chosen
  }
  return navigator.language.toLowerCase().startsWith('pl') ? 'pl' : 'en'
}

export function chooseLanguage(language: Language) {
  localStorage.setItem(STORAGE_KEY, language)
  return i18n.changeLanguage(language)
}

export function formatDate(instant: string) {
  return new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'long',
    timeZone: TIME_ZONE,
  }).format(new Date(instant))
}

i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language
})

void i18n.use(initReactI18next).init({
  lng: preferredLanguage(),
  fallbackLng: 'en',
  resources: { en: { translation: en }, pl: { translation: pl } },
  initAsync: false,
  interpolation: { escapeValue: false },
})

export { i18n }
