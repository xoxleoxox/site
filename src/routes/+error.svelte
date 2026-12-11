<script lang="ts">
  import { page } from '$app/state'
  import PageMeta from '$lib/components/layout/page-meta.svelte'
  import { try_get_site_config } from '$lib/content/site'
  import { try_get_locale } from '$lib/i18n/context'
  import { site_href } from '$lib/navigation/path'

  let { status = 500 }: { status?: number } = $props()
  // The root layout sets these contexts. If its own load failed, it never ran,
  // so fall back to defaults rather than letting the error page 500 itself.
  const i18n = try_get_locale()
  const site = try_get_site_config()
  // `page.status` is authoritative here; the prop can arrive as the default
  // while the thrown error already carries the real status.
  const http_status = $derived(page.status || status)
  const is_missing = $derived(http_status === 404)
  const code = $derived(is_missing ? i18n.t('error_code') : String(http_status))
  const heading = $derived(
    is_missing ? i18n.t('error_title') : (page.error?.message ?? i18n.t('error_body')),
  )
  const body = $derived(i18n.t('error_body'))
  const title = $derived(
    [code, heading].join(site.current.seo.title_separator),
  )
</script>

<PageMeta description={body} {title} />

<main class="error-page" id="main-content">
  <div class="error-plate">
    <p class="error-code" aria-hidden="true">{code}</p>
    <h1>{heading}</h1>
    <p class="error-body">{body}</p>
    <nav class="error-links" aria-label={i18n.t('site_nav')}>
      <a href={site_href('/')}>{i18n.t('error_home')}</a>
      <a href={site_href('/records')}>{i18n.t('error_records')}</a>
      <a href={site_href('/fragment')}>{i18n.t('error_fragment')}</a>
    </nav>
  </div>
</main>

<style>
  .error-page {
    display: grid;
    box-sizing: border-box;
    width: min(100%, var(--frame-measure));
    min-height: 100svh;
    margin-inline: auto;
    padding: clamp(4rem, 14vh, 9rem) var(--inline-gutter)
      clamp(4rem, 12vh, 8rem);
    place-items: center;
  }

  .error-plate {
    width: min(100%, 34rem);
    border-top: 1px solid var(--color-boundary);
    padding-top: clamp(1.5rem, 4vw, 2.25rem);
  }

  .error-code {
    margin: 0 0 0.75rem;
    color: var(--color-muted);
    font-family: var(--font-stack-sans);
    font-size: 0.625rem;
    font-variant-numeric: tabular-nums;
    font-weight: 500;
    letter-spacing: 0.18em;
    line-height: 1;
    text-transform: uppercase;
  }

  h1 {
    margin: 0;
    color: var(--color-text);
    font-family: var(--font-stack-serif);
    font-size: clamp(1.5rem, 3.4vw, 2.15rem);
    font-weight: 700;
    letter-spacing: 0;
    line-height: 1.25;
  }

  .error-body {
    margin: 0.85rem 0 0;
    color: var(--color-text-secondary);
    font-family: var(--font-stack-serif);
    font-size: 0.9375rem;
    line-height: 1.7;
  }

  .error-links {
    display: flex;
    margin-top: clamp(1.75rem, 4vw, 2.5rem);
    flex-wrap: wrap;
    gap: 0.5rem 1.5rem;
  }

  .error-links a {
    display: inline-flex;
    min-height: 2.75rem;
    align-items: center;
    color: var(--color-text-secondary);
    font-family: var(--font-stack-serif);
    font-size: 0.9375rem;
    line-height: 1.4;
    text-decoration: none;
    transition: color var(--dur-micro) var(--ease-out);
  }

  .error-links a::before {
    width: 1rem;
    height: 1px;
    margin-inline-end: 0.5rem;
    content: '';
    background-color: var(--color-guide);
  }

  @media (hover: hover) {
    .error-links a:hover {
      color: var(--color-text-link);
    }
  }

  .error-links a:focus-visible {
    outline: 2px solid var(--color-focus);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    .error-links a {
      transition: none;
    }
  }
</style>
