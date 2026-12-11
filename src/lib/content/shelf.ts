/**
 * Shapes shared by the shelf fetcher (server-only) and the shelf components.
 * Kept out of `bangumi.server.ts` so the client never imports a server module,
 * even for types.
 */

export interface ShelfBook {
  id: number
  title: string
  original_title: string
  cover?: string
  date?: string
  rating?: number
  progress?: string
  updated?: string
}

export interface Shelf {
  reading: ShelfBook[]
  finished: ShelfBook[]
  /** ISO timestamp of the fetch, so the page can say how fresh it is. */
  synced_at?: string
  /** True when Bangumi could not be read; the page then says so. */
  stale: boolean
  /** Bangumi profile the shelf belongs to. */
  username?: string
}
