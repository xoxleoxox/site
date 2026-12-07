import { resolve } from '$app/paths'

const resolve_path = resolve as (path: string) => string

export function site_href(path: string) {
  if (!path.startsWith('/')) {
    throw new Error(`Expected an absolute site path, received "${path}".`)
  }

  const resolved = resolve_path(path)
  // `resolve()` needs a matched route; on the error page there is none and it
  // falls back to a relative path, which would resolve against the broken URL.
  return resolved.startsWith('/') ? resolved : path
}
