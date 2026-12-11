import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

const root = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  resolve: {
    alias: {
      // The SvelteKit aliases are only wired up by its Vite plugin; tests run
      // the same modules through plain Vite, so point them at the real folders.
      $lib: `${root}src/lib`,
      // `$env/dynamic/private` is a SvelteKit virtual module. Tests get a plain
      // object they can assign to, so nothing reads the real environment.
      '$env/dynamic/private': `${root}tests/stubs/env-private.ts`,
      // Vite cannot resolve a path segment that starts with `+` from a test
      // file, so the route module gets a plain name of its own.
      '@route/shelf-sync': `${root}src/routes/api/shelf-sync/+server.ts`,
    },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    // Content modules read TOML/Markdown from disk and a few parse once, so a
    // single process keeps the runs fast and ordered.
    pool: 'forks',
  },
})
