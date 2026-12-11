/**
 * Stand-in for SvelteKit's `$env/dynamic/private`, which only exists inside the
 * framework's Vite pipeline. Tests import this module directly and set values.
 */
export const env: Record<string, string | undefined> = {}
