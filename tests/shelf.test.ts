import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { env } from './stubs/env-private'
import { bangumi_shelf } from '$lib/content/bangumi.server'

/** Shape Bangumi returns for /v0/users/{name}/collections. */
function collection_page(
  items: Array<{ id: number; type: number; name_cn?: string; name?: string }>,
) {
  return {
    data: items.map((item) => ({
      ep_status: 0,
      rate: 0,
      subject: { name: item.name ?? 'Original', name_cn: item.name_cn },
      subject_id: item.id,
      type: item.type,
      updated_at: '2026-12-01T00:00:00.000Z',
      vol_status: 0,
    })),
  }
}

function json_response(body: unknown, status = 200) {
  return {
    json: async () => body,
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
  } as unknown as Response
}

beforeEach(() => {
  env.BANGUMI_TOKEN = 'test-token'
  // The retry path logs a warning on purpose; keep the test output readable.
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  env.BANGUMI_TOKEN = undefined
})

describe('bangumi_shelf', () => {
  it('returns an empty stale shelf when no token is configured', async () => {
    env.BANGUMI_TOKEN = undefined
    const shelf = await bangumi_shelf()
    expect(shelf).toEqual({ finished: [], reading: [], stale: true })
  })

  it('splits collections into reading and finished, not the other way round', async () => {
    // Bangumi: 2 = 看过, 3 = 在看. The page used to show them swapped.
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: URL) => {
        const url = new URL(String(input))
        if (url.pathname === '/v0/me') {
          return json_response({ username: 'lithium_peko' })
        }
        return json_response(
          collection_page([
            { id: 1, name_cn: '在读的书', type: 3 },
            { id: 2, name_cn: '读过的书', type: 2 },
          ]),
        )
      }),
    )

    const shelf = await bangumi_shelf()
    expect(shelf.stale).toBe(false)
    expect(shelf.reading.map((book) => book.id)).toEqual([1])
    expect(shelf.finished.map((book) => book.id)).toEqual([2])
    expect(shelf.username).toBe('lithium_peko')
  })

  it('keeps paging until a short page arrives, ignoring total', async () => {
    let page = 0
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: URL) => {
        const url = new URL(String(input))
        if (url.pathname === '/v0/me') {
          return json_response({ username: 'lithium_peko' })
        }

        page += 1
        if (page === 1) {
          // A full page without `total`: the old code stopped here.
          const items = Array.from({ length: 50 }, (_, index) => ({
            id: index + 1,
            name_cn: `书 ${index + 1}`,
            type: 2,
          }))
          return json_response(collection_page(items))
        }
        return json_response(collection_page([{ id: 51, name_cn: '最后一本', type: 2 }]))
      }),
    )

    const shelf = await bangumi_shelf()
    expect(shelf.finished).toHaveLength(51)
    expect(page).toBe(2)
  })

  it('fails the build instead of publishing an empty shelf', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => json_response({ message: 'bad token' }, 401)),
    )

    await expect(bangumi_shelf()).rejects.toThrow(/401/)
  })

  it('retries once before giving up', async () => {
    let calls = 0
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: URL) => {
        const url = new URL(String(input))
        if (url.pathname === '/v0/me') {
          calls += 1
          if (calls === 1) return json_response({}, 502)
          return json_response({ username: 'lithium_peko' })
        }
        return json_response(collection_page([]))
      }),
    )

    const shelf = await bangumi_shelf()
    expect(calls).toBe(2)
    expect(shelf.stale).toBe(false)
  })

  it('fails when the profile has no username', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => json_response({ nickname: 'no username here' })),
    )

    await expect(bangumi_shelf()).rejects.toThrow(/no username/)
  })

  it('sorts each group by most recent update', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: URL) => {
        const url = new URL(String(input))
        if (url.pathname === '/v0/me') return json_response({ username: 'lithium_peko' })
        return json_response({
          data: [
            {
              subject: { name: 'old' },
              subject_id: 1,
              type: 2,
              updated_at: '2026-01-01T00:00:00.000Z',
            },
            {
              subject: { name: 'new' },
              subject_id: 2,
              type: 2,
              updated_at: '2026-12-01T00:00:00.000Z',
            },
          ],
        })
      }),
    )

    const shelf = await bangumi_shelf()
    expect(shelf.finished.map((book) => book.id)).toEqual([2, 1])
  })
})


