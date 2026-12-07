<script lang="ts">
  import EntryDetail from '$lib/components/archive/entry-detail.svelte'
  import PageMeta from '$lib/components/layout/page-meta.svelte'
  import { get_library_config } from '$lib/content/library'
  import { pick_localized } from '$lib/content/localized'
  import { get_site_config, site_title } from '$lib/content/site'
  import { get_locale } from '$lib/i18n/context'
  import { site_href } from '$lib/navigation/path'

  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  const library = get_library_config()
  const site = get_site_config()
  const i18n = get_locale()
  const collection_title = $derived(
    pick_localized(library.current.entries[data.collection]).title,
  )
  const title = $derived(
    site_title(
      site.current,
      data.document.frontmatter.title,
      collection_title,
    ),
  )
</script>

<svelte:head>
  {#if data.previous}
    <link
      rel="prev"
      href={site_href(
        `/${data.previous.collection}/${data.previous.id}`,
      )}
    />
  {/if}
  {#if data.next}
    <link
      rel="next"
      href={site_href(`/${data.next.collection}/${data.next.id}`)}
    />
  {/if}
</svelte:head>

<PageMeta
  description={data.document.frontmatter.summary}
  {title}
  type="article"
/>

<EntryDetail
  comments={site.current.comments}
  collection={data.collection}
  document={data.document}
  next={data.next}
  previous={data.previous}
/>
