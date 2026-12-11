import { createContext } from 'svelte'

import type { SiteConfig } from './schema'

export const [get_site_config, set_site_config] = createContext<{
  current: SiteConfig
}>()

/**
 * For the error page only: when the root layout's load throws, the layout never
 * runs and this context was never set. Callers only need the title separator,
 * so an empty shell is enough to keep the error page rendering.
 */
export function try_get_site_config(): { current: SiteConfig } {
  try {
    return get_site_config()
  } catch {
    return { current: { seo: { title_separator: ' · ' } } as SiteConfig }
  }
}

export function format_template(
  template: string,
  values: Record<string, string | number>,
) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key]
    return value === undefined ? match : String(value)
  })
}

export function site_title(site: SiteConfig, ...parts: string[]) {
  return [...parts, site.title].join(site.seo.title_separator)
}
