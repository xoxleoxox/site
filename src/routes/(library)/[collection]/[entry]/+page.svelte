<script lang="ts">
  import EntryDetail from '$lib/components/archive/entry-detail.svelte'
  import PageMeta from '$lib/components/layout/page-meta.svelte'
  import { get_library_config } from '$lib/content/library'
  import { pick_localized } from '$lib/content/localized'
  import { get_site_config, site_title } from '$lib/content/site'

  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  const library = get_library_config()
  const site = get_site_config()
  const collection_title = $derived(
    pick_localized(library.current.entries[data.collection]).title,
  )
</script>

<PageMeta
  description={data.document.frontmatter.summary}
  title={site_title(
    site.current,
    data.document.frontmatter.title,
    collection_title,
  )}
  type="article"
/>

<EntryDetail
  comments={site.current.comments}
  collection={data.collection}
  document={data.document}
/>
