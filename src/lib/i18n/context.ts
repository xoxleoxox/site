import { createContext } from 'svelte'

import { default_locale } from './locales'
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

/**
 * For the error page only. When the root layout's own load throws, SvelteKit
 * renders `+error.svelte` without that layout, so the context was never set and
 * `get_locale()` would throw — turning a 404 into a 500. Falls back to the
 * default language instead.
 */
export function try_get_locale(): LocaleContext {
  try {
    return get_locale()
  } catch {
    return locale_context(() => default_locale)
  }
}
