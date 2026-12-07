import {
  default_locale,
  is_locale,
  locale_storage_key,
  locale_tags,
  type Locale,
} from './locales'

// A single module-level rune: every component that reads `locale_state.current`
// re-renders when the language changes, and the choice survives reloads.
let current = $state<Locale>(default_locale)

export const locale_state = {
  get current() {
    return current
  },
}

export function set_locale(next: Locale) {
  current = next
  apply_document_locale()
}

export function cycle_locale() {
  const index = locales_order.indexOf(current)
  set_locale(locales_order[(index + 1) % locales_order.length] ?? default_locale)
}

const locales_order: Locale[] = ['zh', 'en', 'ja']

/** Reads the stored preference; safe to call before hydration. */
export function restore_locale() {
  const stored = read_stored_locale()
  if (stored && stored !== current) {
    current = stored
    apply_document_locale()
  }
}

// Restore as soon as this module loads (i.e. at hydration start) rather than in
// onMount, so a returning English/Japanese reader sees the switch one frame
// earlier. Prerendered HTML is shared by every language, so the first paint
// before hydration is always Chinese; this keeps the gap as short as possible.
restore_locale()

export function persist_locale(next: Locale) {
  try {
    localStorage.setItem(locale_storage_key, next)
  } catch {
    // Private mode or blocked storage: the in-memory choice still applies.
  }
}

function read_stored_locale(): Locale | undefined {
  try {
    const stored = localStorage.getItem(locale_storage_key)
    if (is_locale(stored)) return stored
  } catch {
    // Ignore blocked storage.
  }
  return undefined
}

export function apply_document_locale() {
  if (typeof document === 'undefined') return
  document.documentElement.lang = locale_tags[current]
}

/** Inline in app.html: set <html lang> before first paint to avoid a flash. */
export const locale_boot_script = `(function(){try{var l=localStorage.getItem('${locale_storage_key}');if(l==='en'||l==='ja'||l==='zh'){document.documentElement.lang=l==='zh'?'zh-CN':l;document.documentElement.dataset.locale=l;}}catch(e){}})();`
