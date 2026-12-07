import { createContext } from 'svelte'

import type { Locale } from './locales'
import type { MessageKey } from './messages'
import { translate } from './translate'

export interface LocaleContext {
  readonly current: Locale
  t(key: MessageKey, values?: Record<string, string | number>): string
}

export const [get_locale, set_locale] = createContext<LocaleContext>()

export function locale_context(read: () => Locale): LocaleContext {
  return {
    get current() {
      return read()
    },
    t(key, values) {
      return translate(read(), key, values)
    },
  }
}
