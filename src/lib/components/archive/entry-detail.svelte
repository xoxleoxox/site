<script lang="ts">
  import Giscus from '$lib/components/comments/giscus.svelte'
  import ReadingProgress from '$lib/components/layout/reading-progress.svelte'
  import Content from '$lib/components/markdown/document.svelte'
  import { entry_path, type EntryCollection } from '$lib/content/entries'
  import { get_library_config } from '$lib/content/library'
  import { pick_localized } from '$lib/content/localized'
  import { reading_minutes } from '$lib/content/reading-time'
  import type { EntryDocument, SiteConfig } from '$lib/content/schema'
  import { get_locale } from '$lib/i18n/context'
  import { site_href } from '$lib/navigation/path'

  import BackLink from './back-link.svelte'
  import { format_published_date } from './date'
  import EntryHeader from './entry-header.svelte'
  import EntryNav from './entry-nav.svelte'
  import ReadingPlane from './reading-plane.svelte'

  interface Props {
    comments: SiteConfig['comments']
    collection: EntryCollection
    document: EntryDocument
    next?: { collection: EntryCollection; id: string; title: string }
    previous?: { collection: EntryCollection; id: string; title: string }
  }

  let { comments, collection, document, next, previous }: Props = $props()
  const library = get_library_config()
  const i18n = get_locale()
  const collection_config = $derived(
    pick_localized(library.current.entries[collection]),
  )
  const collection_href = $derived(site_href(entry_path(collection)))
  let article: HTMLElement | undefined = $state()

  const reading = $derived(
    i18n.t('reading_time', {
      minutes: reading_minutes(document.nodes),
    }),
  )

  // An edit date only earns a line when it differs from the publish date.
  const updated = $derived(
    document.frontmatter.updated &&
      document.frontmatter.updated !== document.frontmatter.published
      ? i18n.t('updated_on', {
          date: format_published_date(document.frontmatter.updated, 'long'),
        })
      : undefined,
  )
</script>

<ReadingProgress target={article} />

<ReadingPlane kind={collection}>
  <article
    bind:this={article}
    id="content"
    class="entry-detail"
    data-collection={collection}
  >
    <EntryHeader
      back_href={collection_href}
      back_label={collection_config.title}
      {collection}
      meta={`${collection_config.meta_label} / ${format_published_date(document.frontmatter.published, 'long')}`}
      {reading}
      summary={document.frontmatter.summary}
      title={document.frontmatter.title}
      {updated}
    />

    <div class="entry-body">
      <Content {document} font={document.frontmatter.font} />
    </div>

    <EntryNav
      href_for={(entry) => site_href(entry_path(entry.collection, entry.id))}
      label={i18n.t('entry_nav')}
      next={next}
      next_label={i18n.t('entry_next')}
      previous={previous}
      previous_label={i18n.t('entry_prev')}
    />

    <Giscus config={comments} term={document.frontmatter.title} />

    <footer class="entry-footer">
      <BackLink
        href={collection_href}
        label={collection_config.back_label}
      />
    </footer>
  </article>
</ReadingPlane>

<style>
  .entry-detail {
    min-width: 0;
  }

  :global(.archive-entry-header),
  .entry-body,
  .entry-footer {
    width: 100%;
  }

  .entry-body {
    margin-top: clamp(2.75rem, 7vw, 5rem);
  }

  .entry-footer {
    margin-top: clamp(2.5rem, 6vw, 3.5rem);
    border-top: 1px solid var(--color-boundary);
  }
</style>
