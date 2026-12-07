import {
  default_locale,
  is_locale,
  locales,
  type Locale,
} from './locales'
import { messages, type MessageKey } from './messages'

export function translate(
  locale: Locale,
  key: MessageKey,
  values?: Record<string, string | number>,
) {
  const template = messages[locale][key] ?? messages[default_locale][key]
  if (!values) return template

  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = values[name]
    return value === undefined ? match : String(value)
  })
}

export function next_locale(locale: Locale) {
  const index = locales.indexOf(locale)
  return locales[(index + 1) % locales.length] ?? default_locale
}

export { is_locale }
export type { Locale, MessageKey }
