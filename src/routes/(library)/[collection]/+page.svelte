<script lang="ts">
  import EntryIndex from '$lib/components/archive/entry-index.svelte'
  import PageMeta from '$lib/components/layout/page-meta.svelte'
  import { pick_localized } from '$lib/content/localized'
  import { get_site_config, site_title } from '$lib/content/site'
  import type { EntryIndexDocument } from '$lib/content/schema'
  import type { Locale } from '$lib/i18n/locales'

  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  const site = get_site_config()
  const index = $derived(
    pick_localized(
      data.index as unknown as Record<Locale, EntryIndexDocument>,
    ),
  )
</script>

<PageMeta
  description={index.frontmatter.description}
  title={site_title(site.current, index.frontmatter.title)}
/>

<EntryIndex
  collection={data.collection}
  document={index}
  entries={data.entries}
/>
