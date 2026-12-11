import { env } from '$env/dynamic/private'

import type { Shelf, ShelfBook } from './shelf'

export type { Shelf, ShelfBook } from './shelf'

/**
 * Bangumi subject type for books.
 */
const book_subject_type = 1

/**
 * Bangumi's CollectionType: 1 想看 / 2 看过 / 3 在看 / 4 搁置 / 5 抛弃.
 * We only show what is currently being read and what is finished.
 */
const reading_type = 3
const finished_type = 2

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

/** Bangumi occasionally stalls after accepting the connection. */
const request_timeout = 8000

/** Page size for collection paging; also the "last page" signal. */
const page_size = 50

/** Bangumi sends empty strings for missing fields; treat those as absent. */
function optional_text(value: string | undefined) {
  return value?.trim() ? value : undefined
}

/** Picks the first non-empty string, so a blank field never wins over a filled one. */
function first_text(...values: (string | undefined)[]) {
  return values.find((value) => value?.trim()) ?? ''
}

function cover_of(images: CollectionSubject['images']) {
  if (!images) return undefined
  return images.large ?? images.common ?? images.medium ?? undefined
}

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
  const progress = progress_label(item)

  return {
    cover: cover_of(subject.images),
    date: optional_text(subject.date),
    id: item.subject_id,
    original_title: subject.name ?? '',
    progress: optional_text(progress),
    rating: item.rate && item.rate > 0 ? item.rate : undefined,
    title: first_text(subject.name_cn, subject.name),
    updated: optional_text(item.updated_at),
  }
}

async function bangumi_get<T>(
  path: string,
  token: string,
  params?: Record<string, string>,
) {
  const url = new URL(`https://api.bgm.tv${path}`)
  for (const [key, value] of Object.entries(params ?? {})) {
    url.searchParams.set(key, value)
  }

  // Bangumi occasionally accepts the connection and then stalls. Without a
  // deadline the whole build would hang until the platform kills it.
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      'User-Agent': user_agent,
    },
    signal: AbortSignal.timeout(request_timeout),
  })
  if (!response.ok) {
    throw new Error(
      `Bangumi ${path} → ${response.status} ${response.statusText}`,
    )
  }
  return (await response.json()) as T
}

/** One retry: a single lost packet should not fail a daily build. */
async function bangumi_get_with_retry<T>(
  path: string,
  token: string,
  params?: Record<string, string>,
) {
  try {
    return await bangumi_get<T>(path, token, params)
  } catch (error) {
    console.warn(`[bangumi] ${path} failed, retrying once:`, error)
    return await bangumi_get<T>(path, token, params)
  }
}

async function fetch_collections(username: string, token: string) {
  const items: CollectionItem[] = []
  let offset = 0

  for (;;) {
    // Paging is inherently sequential: the next request's offset depends on how
    // many items this one returned.
    // oxlint-disable-next-line no-await-in-loop
    const page = await bangumi_get_with_retry<{
      data?: CollectionItem[]
      total?: number
    }>(`/v0/users/${encodeURIComponent(username)}/collections`, token, {
      limit: String(page_size),
      offset: String(offset),
      subject_type: String(book_subject_type),
    })

    const batch = page.data ?? []
    items.push(...batch)
    offset += batch.length

    // Stop when the page is short: `total` is not guaranteed to come back, and
    // trusting it would silently truncate the shelf at one page.
    if (batch.length < page_size) break
  }

  return items
}

/**
 * Reads the bookshelf from Bangumi. The access token stays in the environment
 * and never reaches the client: this runs at build time only.
 *
 * A missing token is allowed so the public repo still builds for contributors;
 * the page then says the shelf is unavailable.
 *
 * A failed request is *not* allowed to publish an empty shelf, because the page
 * is prerendered: an empty result would overwrite good data on the live site
 * and nobody would notice, since the page still returns 200. Failing the build
 * leaves the previous deployment serving the last good shelf instead.
 */
export async function bangumi_shelf(): Promise<Shelf> {
  const token = env.BANGUMI_TOKEN?.trim()
  if (!token) return { finished: [], reading: [], stale: true }

  const me = await bangumi_get_with_retry<{
    username?: string
    nickname?: string
  }>('/v0/me', token)
  const { username } = me
  if (!username) {
    throw new Error('Bangumi /v0/me returned no username')
  }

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
}
