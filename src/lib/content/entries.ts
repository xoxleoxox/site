import type { Localized } from './localized'
import type { ContentEntry, EntryFrontmatter } from './schema'

export const entry_collections = ['records', 'fragment'] as const

export type EntryCollection = (typeof entry_collections)[number]

export type CollectionEntry = ContentEntry<EntryFrontmatter> & {
  collection: EntryCollection
}

export interface EntryLink {
  /** Collection title per locale, so the footer can follow the UI language. */
  collection: Localized<string>
  href: string
  id: string
  title: string
}

export interface CollectionLabel {
  meta_label: string
  title: string
}

export function is_entry_collection(
  value: string,
): value is EntryCollection {
  return entry_collections.includes(value as EntryCollection)
}

export function entry_path(collection: EntryCollection, id?: string) {
  return id ? `/${collection}/${id}` : `/${collection}`
}
