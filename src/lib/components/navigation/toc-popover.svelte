<script lang="ts">
  import { observe_active_heading } from '$lib/browser/active-heading'
  import type { HeadingEntry } from '$lib/content/headings'
  import { get_locale } from '$lib/i18n/context'

  import RailAction from './rail-action.svelte'
  import TocList from './toc-list.svelte'

  interface Props {
    entries: readonly HeadingEntry[]
  }

  let { entries }: Props = $props()
  const i18n = get_locale()
  let open = $state(false)
  let active_index = $state(0)
  let container = $state<HTMLDivElement>()

  const has_entries = $derived(entries.length > 0)
  const trigger = $derived(
    container?.querySelector<HTMLButtonElement>('button') ?? undefined,
  )

  function close(restore_focus = false) {
    open = false
    if (restore_focus) trigger?.focus()
  }

  function on_keydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      close(true)
    }
  }

  function on_pointerdown(event: PointerEvent) {
    if (!open) return
    if (event.target instanceof Node && container?.contains(event.target)) {
      return
    }
    close()
  }

  $effect(() => {
    if (!open) return
    // Track the heading in view only while the popover is open.
    return observe_active_heading(entries, (index) => {
      active_index = index
    })
  })
</script>

<svelte:window onkeydown={on_keydown} onpointerdown={on_pointerdown} />

{#if has_entries}
  <div bind:this={container} class="toc-popover">
    <RailAction
      controls="toc-popover-panel"
      expanded={open}
      icon="i-ri-list-unordered"
      label={i18n.t('toc_toggle')}
      on_activate={() => (open = !open)}
    />

    {#if open}
      <nav
        id="toc-popover-panel"
        class="toc-popover-panel"
        aria-label={i18n.t('toc_label')}
      >
        <p class="label">{i18n.t('toc_label')}</p>
        <TocList
          {entries}
          {active_index}
          variant="panel"
          on_select={() => close()}
        />
      </nav>
    {/if}
  </div>
{/if}

<style>
  .toc-popover {
    position: relative;
    display: block;
    width: 100%;
    height: 100%;
  }

  .toc-popover-panel {
    position: absolute;
    right: calc(100% + 0.5rem);
    bottom: 0;
    display: grid;
    width: max-content;
    max-width: 15rem;
    max-block-size: min(60vh, 26rem);
    padding: 0.625rem 0.75rem;
    overflow-y: auto;
    border: 1px solid var(--color-boundary);
    background-color: var(--color-paper-prime);
    gap: 0.5rem;
  }

  .label {
    margin: 0;
    color: var(--color-muted);
    font-size: 0.625rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    line-height: 1;
    text-transform: uppercase;
  }

  /* At this width the persistent rail takes over. */
  @media (width >= 80rem) {
    .toc-popover {
      display: none;
    }
  }
</style>
