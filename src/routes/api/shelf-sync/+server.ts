import { env } from '$env/dynamic/private'
import { error, json } from '@sveltejs/kit'

import type { RequestHandler } from './$types'

export const prerender = false

/**
 * Cron entry point: Vercel calls this once a day, and it asks Vercel to rebuild
 * the site so the Bangumi shelf is re-fetched at build time. The shelf data is
 * baked into the static pages, so a rebuild is the only way to refresh it.
 *
 * Vercel sends `Authorization: Bearer $CRON_SECRET` when that variable exists,
 * which keeps the endpoint from being hit by anyone who guesses the path.
 */
export const GET: RequestHandler = async ({ request }) => {
  const secret = env.CRON_SECRET?.trim()
  if (secret) {
    const header = request.headers.get('authorization') ?? ''
    if (header !== `Bearer ${secret}`) throw error(401, 'Unauthorized')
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
