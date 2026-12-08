import { env } from '$env/dynamic/private'

/** Bangumi subject type for books. */
const book_subject_type = 1

/**
 * Bangumi's CollectionType: 1 想看 / 2 看过 / 3 在看 / 4 搁置 / 5 抛弃.
 * We only show what is currently being read and what is finished.
 */
const reading_type = 3
const finished_type = 2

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
  /** True when the token is missing or Bangumi failed; the page then says so. */
  stale: boolean
  /** Bangumi profile the shelf belongs to. */
  username?: string
}

interface CollectionSubject {
  name?: string
  name_cn?: string
  date?: string
  eps?: number
  volumes?: number
  images?: { large?: string; common?: string; medium?: string }
}

interface CollectionItem {
  subject_id: number
  type: number
  rate?: number
  ep_status?: number
  vol_status?: number
  updated_at?: string
  subject?: CollectionSubject
}

const user_agent = 'xoxleoxox-site/1.0 (+https://kessoku.bond)'

function progress_label(item: CollectionItem) {
  const subject = item.subject ?? {}
  const volume = item.vol_status ?? 0
  const volumes = subject.volumes ?? 0
  const episode = item.ep_status ?? 0
  const episodes = subject.eps ?? 0

  if (volumes > 0) return `${volume} / ${volumes} 卷`
  if (episodes > 0) return `${episode} / ${episodes} 话`
  return ''
}

function to_book(item: CollectionItem): ShelfBook {
  const subject = item.subject ?? {}
  const images = subject.images ?? {}

  return {
    cover: images.large ?? images.common ?? images.medium ?? undefined,
    date: subject.date || undefined,
    id: item.subject_id,
    original_title: subject.name ?? '',
    progress: progress_label(item) || undefined,
    rating: item.rate && item.rate > 0 ? item.rate : undefined,
    title: subject.name_cn || subject.name || '',
    updated: item.updated_at || undefined,
  }
}

async function bangumi_get<T>(path: string, token: string, params?: Record<string, string>) {
  const url = new URL(`https://api.bgm.tv${path}`)
  for (const [key, value] of Object.entries(params ?? {})) {
    url.searchParams.set(key, value)
  }

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      'User-Agent': user_agent,
    },
  })
  if (!response.ok) {
    throw new Error(`Bangumi ${path} → ${response.status} ${response.statusText}`)
  }
  return (await response.json()) as T
}

async function fetch_collections(username: string, token: string) {
  const items: CollectionItem[] = []
  let offset = 0

  for (;;) {
    const page = await bangumi_get<{ data?: CollectionItem[]; total?: number }>(
      `/v0/users/${encodeURIComponent(username)}/collections`,
      token,
      {
        limit: '50',
        offset: String(offset),
        subject_type: String(book_subject_type),
      },
    )

    const batch = page.data ?? []
    items.push(...batch)
    offset += batch.length

    if (batch.length === 0 || offset >= (page.total ?? 0)) break
  }

  return items
}

/**
 * Reads the bookshelf from Bangumi. The access token stays in the environment
 * and never reaches the client: this runs at build time only.
 */
export async function bangumi_shelf(): Promise<Shelf> {
  const token = env.BANGUMI_TOKEN?.trim()
  if (!token) return { finished: [], reading: [], stale: true }

  try {
    const me = await bangumi_get<{ username?: string; nickname?: string }>(
      '/v0/me',
      token,
    )
    const username = me.username
    if (!username) throw new Error('Bangumi /v0/me returned no username')

    const items = await fetch_collections(username, token)
    const pick = (type: number) =>
      items
        .filter((item) => item.type === type)
        .map(to_book)
        .sort((left, right) =>
          (right.updated ?? '').localeCompare(left.updated ?? ''),
        )

    return {
      finished: pick(finished_type),
      reading: pick(reading_type),
      stale: false,
      synced_at: new Date().toISOString(),
      username,
    }
  } catch (error) {
    console.warn('[bangumi] shelf fetch failed:', error)
    return { finished: [], reading: [], stale: true }
  }
}
