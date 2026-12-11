import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { env } from './stubs/env-private'
import { GET } from '@route/shelf-sync'

/**
 * The route throws SvelteKit `HttpError`s. They carry a `status` and a `body`,
 * which is all the tests need, so avoid depending on the framework's class.
 */
async function call(authorization?: string) {
  const request = new Request('https://kessoku.bond/api/shelf-sync', {
    headers: authorization ? { authorization } : {},
  })

  try {
    const response = await GET({ request } as never)
    return { ok: true, body: await (response as Response).json() }
  } catch (error) {
    const http = error as { status?: number; body?: { message?: string } }
    return { ok: false, status: http.status, message: http.body?.message }
  }
}

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: true, status: 201 }) as unknown as Response),
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
  env.CRON_SECRET = undefined
  env.DEPLOY_HOOK_URL = undefined
})

describe('GET /api/shelf-sync', () => {
  it('refuses to run without CRON_SECRET instead of skipping the check', async () => {
    env.DEPLOY_HOOK_URL = 'https://api.vercel.com/deploy-hook'
    const result = await call('Bearer anything')
    expect(result.ok).toBe(false)
    expect(result.status).toBe(503)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('rejects a wrong bearer token', async () => {
    env.CRON_SECRET = 'correct-secret'
    env.DEPLOY_HOOK_URL = 'https://api.vercel.com/deploy-hook'

    const result = await call('Bearer wrong-secret')
    expect(result.ok).toBe(false)
    expect(result.status).toBe(401)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('rejects a request with no authorization header', async () => {
    env.CRON_SECRET = 'correct-secret'
    env.DEPLOY_HOOK_URL = 'https://api.vercel.com/deploy-hook'

    const result = await call()
    expect(result.status).toBe(401)
  })

  it('reports a missing deploy hook', async () => {
    env.CRON_SECRET = 'correct-secret'
    const result = await call('Bearer correct-secret')
    expect(result.ok).toBe(false)
    expect(result.status).toBe(500)
  })

  it('triggers the deploy hook with a valid secret', async () => {
    env.CRON_SECRET = 'correct-secret'
    env.DEPLOY_HOOK_URL = 'https://api.vercel.com/deploy-hook'

    const result = await call('Bearer correct-secret')
    expect(result.ok).toBe(true)
    expect(result.body).toMatchObject({ requested: true, status: 201 })
    expect(fetch).toHaveBeenCalledOnce()
    expect(vi.mocked(fetch).mock.calls[0]?.[1]).toMatchObject({ method: 'POST' })
  })

  it('surfaces a failing deploy hook as 502', async () => {
    env.CRON_SECRET = 'correct-secret'
    env.DEPLOY_HOOK_URL = 'https://api.vercel.com/deploy-hook'
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, status: 500 }) as unknown as Response),
    )

    const result = await call('Bearer correct-secret')
    expect(result.status).toBe(502)
  })
})


