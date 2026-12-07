import { entry_collections } from '$lib/content/entries'
import { collection_page } from '$lib/content/entries.server'
import { entry_collection_param } from '$lib/content/entry-route.server'
import { content_dependency } from '$lib/content/hmr'
import { read_content } from '$lib/content/query.server'
import { entry_index_frontmatter_schema } from '$lib/content/schema'
import { default_locale, locales } from '$lib/i18n/locales'

import type { EntryGenerator, PageServerLoad } from './$types'

export const prerender = true

export const entries: EntryGenerator = () =>
  entry_collections.map((collection) => ({ collection }))

export const load: PageServerLoad = async ({ depends, params }) => {
  const collection = entry_collection_param(params.collection)
  depends(content_dependency(collection))
  const { entries } = await collection_page(collection, 1)
  if (!entries) throw new Error('无法创建首页。')

  // One index document per locale: title, kind, description and return label
  // all follow the selected language.
  const indexes = await Promise.all(
    locales.map(async (locale) => {
      const id =
        locale === default_locale ? collection : `${locale}/${collection}`
      depends(content_dependency(id))
      const document = await read_content(id, entry_index_frontmatter_schema)
      if (!document) throw new Error(`Missing content/${id}.md.`)
      return [locale, document.document] as const
    }),
  )

  return {
    collection,
    entries,
    index: Object.fromEntries(indexes),
  }
}
