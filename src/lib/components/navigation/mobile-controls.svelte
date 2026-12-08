<script lang="ts">
  import { reduced_motion } from '$lib/browser/reduced-motion'
  import { scroll_to_top } from '$lib/browser/scroll'
  import { scroll_activity } from '$lib/browser/scroll-activity'
  import { get_page_chrome } from '$lib/components/layout/page-chrome'
  import { get_locale } from '$lib/i18n/context'
  import { onMount } from 'svelte'

  import HomeBrand from './home-brand.svelte'
  import LanguagePanel from './language-panel.svelte'
  import LanguageSwitch from './language-switch.svelte'
  import MobileNavigationPanel from './mobile-navigation-panel.svelte'
  import MobileRail from './mobile-rail.svelte'
  import RailAction from './rail-action.svelte'
  import RailCell from './rail-cell.svelte'
  import TableOfContentsPanel from './table-of-contents-panel.svelte'
  import ThemeCycle from './theme-cycle.svelte'

  const entry_rail_delay = 640
  const rail_settle_delay = 1150
  const observatory_rail_delay = rail_settle_delay * 2
  const chrome = get_page_chrome()
  const i18n = get_locale()
  let scrolling = $state(false)
  let entry_rail_ready = $state(false)
  type RailPanel = 'language' | 'navigation' | 'toc'

  let active_panel = $state<RailPanel>('navigation')
  let observatory_rail_expanded = $state(false)
  let rail_panel_expanded = $state(false)
  const rail_visible = $derived(chrome.content_active || entry_rail_ready)
  const observatory_rail_compact = $derived(
    !chrome.content_active && !observatory_rail_expanded,
  )
  const rail_collapsed = $derived(scrolling || observatory_rail_compact)
  const compact_control = $derived(
    chrome.content_active ? 'return' : 'navigation',
  )
  const has_toc = $derived(chrome.toc_enabled && chrome.toc.length > 0)
  const navigation_open = $derived(
    rail_panel_expanded && active_panel === 'navigation',
  )
  const toc_open = $derived(rail_panel_expanded && active_panel === 'toc')
  const language_open = $derived(
    rail_panel_expanded && active_panel === 'language',
  )
  const navigation_icon = $derived(
    rail_collapsed ? 'i-ri-expand-diagonal-s-line' : 'i-ri-compass-line',
  )
  const navigation_label = $derived(
    observatory_rail_compact
      ? i18n.t('expand_rail')
      : navigation_open
        ? i18n.t('close_site_nav')
        : i18n.t('open_site_nav'),
  )
  const toc_icon = $derived(
    toc_open ? 'i-ri-close-line' : 'i-ri-list-unordered',
  )
  const toc_label = $derived(
    toc_open ? i18n.t('close_toc') : i18n.t('open_toc'),
  )

  const observe_scroll = scroll_activity({
    idle_delay: rail_settle_delay,
    on_activity(active) {
      scrolling = active
      if (active) observatory_rail_expanded = false
    },
  })

  $effect(() => {
    if (!observatory_rail_expanded || rail_panel_expanded) return

    const timer = window.setTimeout(() => {
      observatory_rail_expanded = false
    }, observatory_rail_delay)

    return () => window.clearTimeout(timer)
  })

  function toggle_rail_panel(
    panel: RailPanel,
    toggle: () => void,
  ) {
    if (active_panel !== panel) {
      active_panel = panel
      if (!rail_panel_expanded) toggle()
      return
    }

    toggle()
  }

  function toggle_navigation(toggle: () => void) {
    if (observatory_rail_compact) {
      observatory_rail_expanded = true
      return
    }
    toggle_rail_panel('navigation', toggle)
  }

  function toggle_toc(toggle: () => void) {
    toggle_rail_panel('toc', toggle)
  }

  function toggle_language(toggle: () => void) {
    toggle_rail_panel('language', toggle)
  }

  onMount(() => {
    if (reduced_motion.current) {
      entry_rail_ready = true
      return
    }

    const timer = window.setTimeout(() => {
      entry_rail_ready = true
    }, entry_rail_delay)

    return () => window.clearTimeout(timer)
  })
</script>

{#snippet panel(close: () => void)}
  {#if active_panel === 'language'}
    <LanguagePanel on_close={close} />
  {:else if active_panel === 'toc' && has_toc}
    <TableOfContentsPanel entries={chrome.toc} on_close={close} />
  {:else}
    <MobileNavigationPanel on_close={close} />
  {/if}
{/snippet}

<div {@attach observe_scroll} class="mobile-controls">
  <MobileRail
    visible={rail_visible}
    collapsed={rail_collapsed}
    cells={has_toc ? 6 : 5}
    {compact_control}
    bind:expanded={rail_panel_expanded}
    {panel}
  >
    {#snippet children(toggle_panel, panel_id)}
      <RailCell>
        <HomeBrand />
      </RailCell>

      <RailCell>
        <LanguageSwitch
          controls={panel_id}
          expanded={language_open}
          on_activate={() => toggle_language(toggle_panel)}
          variant="action"
        />
      </RailCell>

      <RailCell
        compact_control
        control="navigation"
        priority={compact_control === 'navigation'
          ? 'primary'
          : 'secondary'}
      >
        <RailAction
          controls={panel_id}
          expanded={navigation_open}
          icon={navigation_icon}
          label={navigation_label}
          on_activate={() => toggle_navigation(toggle_panel)}
        />
      </RailCell>

      {#if has_toc}
        <RailCell>
          <RailAction
            controls={panel_id}
            expanded={toc_open}
            icon={toc_icon}
            label={toc_label}
            on_activate={() => toggle_toc(toggle_panel)}
          />
        </RailCell>
      {/if}

      <RailCell>
        <ThemeCycle />
      </RailCell>

      <RailCell
        compact_control
        control="return"
        priority={compact_control === 'return' ? 'primary' : 'secondary'}
      >
        <RailAction
          icon="i-ri-arrow-up-line"
          label={i18n.t('back_to_top')}
          on_activate={scroll_to_top}
        />
      </RailCell>
    {/snippet}
  </MobileRail>
</div>

<style>
  .mobile-controls {
    --header-ink: var(--color-text);
    display: contents;
    color: var(--color-text);
  }
</style>
