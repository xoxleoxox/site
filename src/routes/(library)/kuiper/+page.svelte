<script lang="ts">
  import PaperSeam from '$lib/components/layout/paper-seam.svelte'
  import DocumentPage from '$lib/components/markdown/document-page.svelte'
  import ShelfGroup from '$lib/components/shelf/group.svelte'
  import { get_locale } from '$lib/i18n/context'

  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  const i18n = get_locale()
</script>

<DocumentPage document={data.document}>
  {#if data.shelf.stale}
    <p class="shelf-note">{i18n.t('shelf_stale')}</p>
  {/if}

  <div class="shelf-transition">
    <PaperSeam />
  </div>

  <div class="shelf-body">
    <ShelfGroup
      books={data.shelf.reading}
      empty={i18n.t('shelf_empty_reading')}
      label={i18n.t('shelf_reading')}
    />
    <ShelfGroup
      books={data.shelf.finished}
      empty={i18n.t('shelf_empty_finished')}
      label={i18n.t('shelf_finished')}
    />
  </div>
</DocumentPage>

<style>
  .shelf-transition {
    width: calc(100% + var(--inline-gutter) * 2);
    margin: clamp(2rem, 5vw, 3.5rem) calc(-1 * var(--inline-gutter)) 0;
  }

  .shelf-body {
    margin-top: clamp(2rem, 5vw, 3rem);
  }

  .shelf-note {
    margin: clamp(1.5rem, 4vw, 2rem) 0 0;
    padding: 0.75rem 1rem;
    border-inline-start: 2px solid var(--color-boundary);
    color: var(--color-muted);
    font-size: 0.75rem;
    line-height: 1.6;
  }
</style>
