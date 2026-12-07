import { locale_state } from '$lib/i18n/state.svelte'
import type { Locale } from '$lib/i18n/locales'
import { default_locale } from '$lib/i18n/locales'

/**
 * Content collections ship one index document per locale (title, kind,
 * description, return label). Entries themselves stay untranslated: they are
 * the author's own words.
 */
export type Localized<T> = Record<Locale, T>

export function localized<T>(defaults: T, overrides?: Partial<Record<Locale, T>>): Localized<T> {
  return {
    zh: defaults,
    en: overrides?.en ?? defaults,
    ja: overrides?.ja ?? defaults,
  }
}

export function pick_localized<T>(values: Localized<T>): T {
  return values[locale_state.current] ?? values[default_locale]
}
