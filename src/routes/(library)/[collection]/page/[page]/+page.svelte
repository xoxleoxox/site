<script lang="ts">
  import EntryIndex from '$lib/components/archive/entry-index.svelte'
  import PageMeta from '$lib/components/layout/page-meta.svelte'
  import { pick_localized } from '$lib/content/localized'
  import type { EntryIndexDocument } from '$lib/content/schema'
  import {
    format_template,
    get_site_config,
    site_title,
  } from '$lib/content/site'
  import type { Locale } from '$lib/i18n/locales'

  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  const site = get_site_config()
  const index = $derived(
    pick_localized(
      data.index as unknown as Record<Locale, EntryIndexDocument>,
    ),
  )
  const page_label = $derived(
    format_template(site.current.pagination.label, {
      page: data.entries.page,
    }),
  )
</script>

<PageMeta
  description={format_template(site.current.seo.page_description, {
    description: index.frontmatter.description,
    page: page_label,
  })}
  title={site_title(site.current, index.frontmatter.title, page_label)}
/>

<EntryIndex
  collection={data.collection}
  document={index}
  entries={data.entries}
/>
