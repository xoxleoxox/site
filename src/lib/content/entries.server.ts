import {
  entry_collections,
  entry_path,
  type CollectionEntry,
  type CollectionLabel,
  type EntryCollection,
  type EntryLink,
} from './entries'
import type { Localized } from './localized'
import { page_count, paginate, read_content } from './query.server'
import { entry_index } from './relations'
import { entry_index_frontmatter_schema } from './schema'
import { entry_source } from './sources.server'
import { default_locale, locales, type Locale } from '$lib/i18n/locales'
export { entry_source } from './sources.server'

export async function all_entry_entries(): Promise<CollectionEntry[]> {
  const groups = await Promise.all(
    entry_collections.map(async (collection) =>
      (await entry_source(collection).entries()).map((entry) => ({
        ...entry,
        collection,
      })),
    ),
  )

  return groups.flat()
}

export async function entry_links(): Promise<EntryLink[]> {
  const groups = await Promise.all(
    entry_collections.map(async (collection) => {
      const [titles, entries] = await Promise.all([
        collection_titles(collection),
        collection_entries(collection),
      ])

      return entries.map((entry) => ({
        collection: titles,
        href: entry_path(collection, entry.id),
        id: `${collection}/${entry.id}`,
        published: entry.frontmatter.published,
        title: entry.frontmatter.title,
      }))
    }),
  )

  return groups
    .flat()
    .sort(
      (left, right) =>
        right.published.localeCompare(left.published) ||
        left.id.localeCompare(right.id),
    )
    .map(({ published: _published, ...entry }) => entry)
}

export async function collection_entries(
  collection: EntryCollection,
): Promise<CollectionEntry[]> {
  return (await entry_source(collection).entries()).map((entry) => ({
    ...entry,
    collection,
  }))
}

async function collection_document(collection: EntryCollection) {
  const document = await read_content(
    collection,
    entry_index_frontmatter_schema,
  )
  if (!document) throw new Error(`Missing content/${collection}.md.`)
  return document.document
}

async function localized_collection_document(
  collection: EntryCollection,
  locale: Locale,
) {
  const id = locale === default_locale ? collection : `${locale}/${collection}`
  const document = await read_content(id, entry_index_frontmatter_schema)
  if (!document) throw new Error(`Missing content/${id}.md.`)
  return document.document
}

export type { CollectionLabel }

/**
 * Collection titles per locale. The footer's recent-signals list shows the
 * collection name next to an entry, and that name has to follow the UI
 * language like everything else around it.
 */
async function collection_titles(
  collection: EntryCollection,
): Promise<Localized<string>> {
  const documents = await Promise.all(
    locales.map((locale) => localized_collection_document(collection, locale)),
  )

  return Object.fromEntries(
    locales.map((locale, index) => [locale, documents[index]!.frontmatter.title]),
  ) as Localized<string>
}

export async function collection_labels(): Promise<
  Record<EntryCollection, Localized<CollectionLabel>>
> {
  const labels = await Promise.all(
    entry_collections.map(async (collection) => {
      const documents = await Promise.all(
        locales.map((locale) =>
          localized_collection_document(collection, locale),
        ),
      )
      const by_locale = Object.fromEntries(
        locales.map((locale, index) => [
          locale,
          {
            meta_label: documents[index]!.frontmatter.meta_label,
            title: documents[index]!.frontmatter.title,
          },
        ]),
      ) as Localized<CollectionLabel>
      return [collection, by_locale] as const
    }),
  )

  return Object.fromEntries(labels) as Record<
    EntryCollection,
    Localized<CollectionLabel>
  >
}

export async function collection_page(
  collection: EntryCollection,
  page: number,
) {
  const [entries, document] = await Promise.all([
    all_entry_entries(),
    collection_document(collection),
  ])

  return {
    document,
    entries: paginate(
      entry_index(entries).filter(
        (entry) => entry.collection === collection,
      ),
      page,
    ),
  }
}

export async function collection_page_entries() {
  const indexed = entry_index(await all_entry_entries())

  return entry_collections.flatMap((collection) =>
    Array.from(
      {
        length: Math.max(
          0,
          page_count(
            indexed.filter((entry) => entry.collection === collection)
              .length,
          ) - 1,
        ),
      },
      (_, index) => ({ collection, page: String(index + 2) }),
    ),
  )
}

export function entry_route_entries() {
  return entry_collections.flatMap((collection) =>
    entry_source(collection)
      .keys()
      .map((entry) => ({ collection, entry })),
  )
}

export async function entry_page(collection: EntryCollection, id: string) {
  const [entry, entries] = await Promise.all([
    entry_source(collection).document(id),
    all_entry_entries(),
  ])
  if (!entry) return undefined

  const indexed = entry_index(entries)
  const position = indexed.findIndex(
    (current) => current.collection === collection && current.id === id,
  )
  if (position < 0) return undefined

  // entry_index() is newest-first, so the item after this one is older.
  const neighbour = (offset: number) => {
    const found = indexed[position + offset]
    return found
      ? { collection: found.collection, id: found.id, title: found.title }
      : undefined
  }

  return {
    document: entry.document,
    next: neighbour(-1),
    previous: neighbour(1),
  }
}
