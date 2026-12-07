import { locale_state } from '$lib/i18n/state.svelte'
import type { Locale } from '$lib/i18n/locales'

const date_locales: Record<Locale, string> = {
  zh: 'zh-CN',
  en: 'en-GB',
  ja: 'ja-JP',
}

type DateFormat = 'long' | 'short'

const options: Record<DateFormat, Intl.DateTimeFormatOptions> = {
  long: { day: 'numeric', month: 'long', timeZone: 'UTC', year: 'numeric' },
  short: { day: 'numeric', month: 'short', timeZone: 'UTC', year: 'numeric' },
}

const formatters = new Map<string, Intl.DateTimeFormat>()

/**
 * Dates follow the interface language: the reader picked English or Japanese,
 * so "2026年11月25日" turning into "25 November 2026" is expected.
 */
export function format_published_date(value: string, format: DateFormat = 'short') {
  const locale = date_locales[locale_state.current] ?? date_locales.zh
  const key = `${locale}:${format}`

  let formatter = formatters.get(key)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, options[format])
    formatters.set(key, formatter)
  }

  return formatter.format(new Date(`${value}T00:00:00Z`))
}
