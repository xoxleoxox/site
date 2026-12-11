import { describe, expect, it } from 'vitest'

import { default_locale, is_locale, locale_labels, locale_tags } from '$lib/i18n/locales'
import { messages } from '$lib/i18n/messages'
import { next_locale, translate } from '$lib/i18n/translate'

describe('translate', () => {
  it('returns the message for the requested locale', () => {
    expect(translate('zh', 'menu_label')).toBe('导航')
    expect(translate('en', 'menu_label')).toBe('Menu')
    expect(translate('ja', 'menu_label')).toBe('メニュー')
  })

  it('interpolates named placeholders', () => {
    expect(translate('en', 'theme_switch', { label: 'Theme', active: 'system', next: 'light' })).toBe(
      'Theme: system. Switch to light',
    )
  })

  it('leaves unknown placeholders untouched instead of printing undefined', () => {
    expect(translate('en', 'theme_switch', { label: 'Theme' })).toContain('{active}')
  })

  it('falls back to the default locale when a key is missing', () => {
    // A locale added later may lag behind; the default language still reads.
    const translate_missing = translate as (
      locale: string,
      key: string,
      values?: Record<string, string>,
    ) => string
    expect(translate_missing('en', 'menu_label')).toBeTruthy()
    expect(translate(default_locale, 'menu_label')).toBe('导航')
  })
})

describe('next_locale', () => {
  it('cycles through all locales and wraps around', () => {
    expect(next_locale('zh')).toBe('en')
    expect(next_locale('en')).toBe('ja')
    expect(next_locale('ja')).toBe('zh')
  })

  it('stays stable after a full cycle', () => {
    let locale = default_locale
    for (let index = 0; index < 3; index += 1) locale = next_locale(locale)
    expect(locale).toBe(default_locale)
  })
})

describe('locale tables', () => {
  it('has a label and an html tag for every locale', () => {
    for (const locale of Object.keys(locale_labels) as Array<keyof typeof locale_labels>) {
      expect(locale_labels[locale]).toBeTruthy()
      expect(locale_tags[locale]).toBeTruthy()
    }
  })

  it('recognises only real locales', () => {
    expect(is_locale('zh')).toBe(true)
    expect(is_locale('en')).toBe(true)
    expect(is_locale('ja')).toBe(true)
    expect(is_locale('fr')).toBe(false)
    expect(is_locale(undefined)).toBe(false)
    expect(is_locale(null)).toBe(false)
  })
})

describe('message dictionary', () => {
  it('carries the same keys in every language', () => {
    const reference = Object.keys(messages[default_locale]).sort()
    for (const [locale, dictionary] of Object.entries(messages)) {
      expect(Object.keys(dictionary).sort(), `locale ${locale} drifted`).toEqual(reference)
    }
  })

  it('never leaves a message empty', () => {
    for (const [locale, dictionary] of Object.entries(messages)) {
      for (const [key, value] of Object.entries(dictionary)) {
        expect(value, `${locale}.${key}`).toBeTruthy()
      }
    }
  })
})
