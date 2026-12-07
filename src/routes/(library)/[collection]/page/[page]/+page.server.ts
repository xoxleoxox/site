import {
  collection_page,
  collection_page_entries,
} from '$lib/content/entries.server'
import { entry_collection_param } from '$lib/content/entry-route.server'
import { content_dependency } from '$lib/content/hmr'
import { read_content } from '$lib/content/query.server'
import { page_number } from '$lib/content/query.server'
import { entry_index_frontmatter_schema } from '$lib/content/schema'
import { default_locale, locales } from '$lib/i18n/locales'
import { error } from '@sveltejs/kit'

import type { EntryGenerator, PageServerLoad } from './$types'

export const prerender = 'auto'

export const entries: EntryGenerator = collection_page_entries

export const load: PageServerLoad = async ({ depends, params }) => {
  const collection = entry_collection_param(params.collection)
  depends(content_dependency(collection))
  const page = page_number(params.page)
  if (!page || page === 1) throw error(404, '未找到内容页')

  const { entries } = await collection_page(collection, page)
  if (!entries) throw error(404, '未找到内容页')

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
