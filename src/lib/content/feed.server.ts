import { render, type NodeHandler } from 'comark/render'

import { entry_path } from './entries'
import { all_entry_entries, entry_source } from './entries.server'
import { read_content } from './query.server'
import { entry_index } from './relations'
import { site_config_schema } from './schema'
import type { EntryCollection } from './entries'

export const feed_limit = 20

export interface FeedEntry {
  collection: EntryCollection
  id: string
  path: string
  published: string
  summary: string
  title: string
  updated: string
  /** Full body as HTML, for readers that show the article inline. */
  content: string
}

function entry_date(entry: { published: string; updated?: string }) {
  return entry.updated ?? entry.published
}

/** Feed readers resolve URLs against their own origin, so ship absolute ones. */
function absolute_asset_urls(html: string, origin: string) {
  return html.replace(
    /\s(href|src)="(\/[^"]*)"/g,
    (_match, attribute: string, path: string) =>
      ` ${attribute}="${origin}${path}"`,
  )
}

/**
 * The site's own components (`::gallery`, `:accent[...]`, `::definition-list`)
 * have no meaning in a feed reader, so map them onto plain HTML that keeps the
 * content readable — and keep the images, which is most of what the gallery is.
 */
const feed_handlers: Record<string, NodeHandler> = {
  gallery: async (node, state) =>
    `<div class="gallery">\n${await state.flow(node, state)}\n</div>`,
  accent: async (node, state) => `<mark>${await state.flow(node, state)}</mark>`,
  'definition-list': async (node, state) =>
    `<dl>\n${await state.flow(node, state)}\n</dl>`,
}

export async function feed_data(origin: string) {
  const [site, entries] = await Promise.all([
    read_content('site', site_config_schema),
    all_entry_entries(),
  ])
  if (!site) throw new Error('Missing content/site.md.')

  const selected = entry_index(entries)
    .sort(
      (left, right) =>
        entry_date(right).localeCompare(entry_date(left)) ||
        left.id.localeCompare(right.id),
    )
    .slice(0, feed_limit)

  const feed_entries: FeedEntry[] = await Promise.all(
    selected.map(async (entry) => {
      const found = await entry_source(entry.collection).document(entry.id)
      const html = found
        ? absolute_asset_urls(
            await render(
              { nodes: found.document.nodes },
              { components: feed_handlers, format: 'text/html' },
            ),
            origin,
          )
        : ''

      return {
        collection: entry.collection,
        content: html,
        id: entry.id,
        path: entry_path(entry.collection, entry.id),
        published: entry.published,
        summary: entry.summary,
        title: entry.title,
        updated: entry_date(entry),
      }
    }),
  )

  return { entries: feed_entries, site: site.document.frontmatter }
}
