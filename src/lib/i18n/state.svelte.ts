import {
  default_locale,
  is_locale,
  locale_labels,
  locale_names,
  locale_storage_key,
  locale_tags,
  locales,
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
  // The server never switches language: prerendered HTML is language-neutral in
  // its markup and the client picks the dictionary. Keep that a guarantee.
  if (typeof document === 'undefined') return
  current = next
  apply_document_locale()
}

export { locale_labels, locale_names }

/**
 * Reads the stored preference and applies it.
 *
 * Deliberately *not* run at module load: the prerendered HTML carries the
 * default language, so switching before hydration makes the first client
 * render disagree with the DOM (Svelte patches it, but attribute fixes and dev
 * warnings are not worth one frame). The root layout calls this in `onMount`,
 * after hydration, and accepts one frame of the default language — `app.html`
 * already sets `<html lang>` from the same stored value.
 */
export function restore_locale() {
  const stored = read_stored_locale()
  if (stored && stored !== current) {
    current = stored
    apply_document_locale()
  }
}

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
  document.documentElement.dataset.locale = current
}
