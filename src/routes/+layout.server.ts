import { entry_links } from '$lib/content/entries.server'
import { content_dependency } from '$lib/content/hmr'
import { read_content } from '$lib/content/query.server'
import { site_config_schema } from '$lib/content/schema'
import { default_locale, locales, type Locale } from '$lib/i18n/locales'
import { site_url } from '$lib/navigation/site-url.server'
import { create_footer_qr } from '$lib/presentation/relay-footer/qr.server'

import type { LayoutServerLoad } from './$types'

type SiteConfigs = Record<Locale, Awaited<ReturnType<typeof read_site>>>

function footer_qr_target(url: URL) {
  return site_url(url.pathname, url)
}

async function read_site(locale: Locale) {
  const source =
    locale === default_locale ? 'site' : `${locale}/site`
  const site = await read_content(source, site_config_schema)
  if (!site) throw new Error(`Missing content/${source}.md.`)
  return site.document.frontmatter
}

export const load: LayoutServerLoad = async ({ depends, url }) => {
  depends(content_dependency('site'))
  locales.forEach((locale) => {
    depends(content_dependency(`${locale}/site`))
  })

  const [sites, footer_entries, footer_qr] = await Promise.all([
    Promise.all(locales.map(read_site)).then(
      (configs) =>
        Object.fromEntries(
          locales.map((locale, index) => [locale, configs[index]]),
        ) as SiteConfigs,
    ),
    entry_links(),
    create_footer_qr(footer_qr_target(url)),
  ])

  return { footer_entries, footer_qr, sites }
}
