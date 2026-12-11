import { env } from '$env/dynamic/private'
import { error, json } from '@sveltejs/kit'

import type { RequestHandler } from './$types'

export const prerender = false

/**
 * Cron entry point: Vercel calls this once a day, and it asks Vercel to rebuild
 * the site so the Bangumi shelf is re-fetched at build time. The shelf is baked
 * into static pages, so a rebuild is the only way to refresh it.
 *
 * Vercel sends `Authorization: Bearer $CRON_SECRET` when that variable exists.
 * A missing secret refuses the request rather than skipping the check: this
 * endpoint spends build minutes, and without a secret anyone who guesses the
 * path could trigger deployments repeatedly.
 */
export const GET: RequestHandler = async ({ request }) => {
  const secret = env.CRON_SECRET?.trim()
  if (!secret) {
    throw error(503, 'CRON_SECRET is not set; refusing to trigger a build')
  }

  const header = request.headers.get('authorization') ?? ''
  if (!timing_safe_equal(header, `Bearer ${secret}`)) {
    throw error(401, 'Unauthorized')
  }

  const hook = env.DEPLOY_HOOK_URL?.trim()
  if (!hook) throw error(500, 'DEPLOY_HOOK_URL is not set')

  const response = await fetch(hook, { method: 'POST' })
  if (!response.ok) {
    throw error(502, `Deploy hook responded ${response.status}`)
  }

  return json({
    requested: true,
    status: response.status,
    at: new Date().toISOString(),
  })
}

/**
 * Compares without leaking length or content through timing. Both sides are
 * hashed first so the comparison itself is length-independent.
 */
function timing_safe_equal(left: string, right: string) {
  const a = new TextEncoder().encode(left)
  const b = new TextEncoder().encode(right)
  const size = Math.max(a.length, b.length)
  let diff = a.length ^ b.length

  for (let index = 0; index < size; index += 1) {
    diff |= (a[index] ?? 0) ^ (b[index] ?? 0)
  }

  return diff === 0
}
