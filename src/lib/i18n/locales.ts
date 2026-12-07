export const locales = ['zh', 'en', 'ja'] as const

export type Locale = (typeof locales)[number]

export const default_locale: Locale = 'zh'

export const locale_labels: Record<Locale, string> = {
  zh: '中文',
  en: 'English',
  ja: '日本語',
}

/**
 * How each language is named *in* each language, for prose like
 * "switch language to …". `locale_labels` stays endonym-only for pickers.
 */
export const locale_names: Record<Locale, Record<Locale, string>> = {
  zh: { zh: '中文', en: '英文', ja: '日文' },
  en: { zh: 'Chinese', en: 'English', ja: 'Japanese' },
  ja: { zh: '中国語', en: '英語', ja: '日本語' },
}

export const locale_tags: Record<Locale, string> = {
  zh: 'zh-CN',
  en: 'en',
  ja: 'ja',
}

export const locale_storage_key = 'xoxleoxox.locale'

export function is_locale(value: string | null | undefined): value is Locale {
  return locales.includes(value as Locale)
}
