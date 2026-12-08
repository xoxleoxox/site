import { bangumi_shelf } from '$lib/content/bangumi.server'
import { extract_headings } from '$lib/content/headings'
import { content_dependency } from '$lib/content/hmr'
import { read_content } from '$lib/content/query.server'
import { page_frontmatter_schema } from '$lib/content/schema'

import type { PageServerLoad } from './$types'

export const prerender = true

export const load: PageServerLoad = async ({ depends }) => {
  depends(content_dependency('kuiper'))
  const [document, shelf] = await Promise.all([
    read_content('kuiper', page_frontmatter_schema),
    bangumi_shelf(),
  ])
  if (!document) throw new Error('Missing content/kuiper.md.')

  return {
    document: document.document,
    shelf,
    toc: extract_headings(document.document.nodes),
  }
}
