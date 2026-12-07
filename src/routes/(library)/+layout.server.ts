import { entry_collections } from '$lib/content/entries'
import { content_dependency } from '$lib/content/hmr'
import type { LibraryConfig } from '$lib/content/library'
import { read_content } from '$lib/content/query.server'
import { entry_index_frontmatter_schema } from '$lib/content/schema'
import type { Locale } from '$lib/i18n/locales'
import { default_locale, locales } from '$lib/i18n/locales'

import type { LayoutServerLoad } from './$types'

function source_id(collection: string, locale: Locale) {
  return locale === default_locale ? collection : `${locale}/${collection}`
}

export const load: LayoutServerLoad = async ({ depends }) => {
  entry_collections.forEach((collection) => {
    depends(content_dependency(collection))
  })
  locales.forEach((locale) => {
    if (locale === default_locale) return
    entry_collections.forEach((collection) => {
      depends(content_dependency(`${locale}/${collection}`))
    })
  })

  const entries = await Promise.all(
    entry_collections.map(async (collection) => {
      const documents = await Promise.all(
        locales.map(async (locale) => {
          const document = await read_content(
            source_id(collection, locale),
            entry_index_frontmatter_schema,
          )
          return [locale, document?.document.frontmatter] as const
        }),
      )
      const missing = documents.find(([, frontmatter]) => !frontmatter)
      if (missing) {
        throw new Error(
          `Missing content/${source_id(collection, missing[0])}.md.`,
        )
      }
      return [collection, Object.fromEntries(documents)] as const
    }),
  )

  return {
    library: {
      entries: Object.fromEntries(entries) as LibraryConfig['entries'],
    },
  }
}
