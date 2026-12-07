<script lang="ts">
  import '../app.css'
  import 'virtual:uno.css'
  import { resolve } from '$app/paths'
  import { install_view_transitions } from '$lib/browser/view-transition'
  import { compact_viewport_query } from '$lib/browser/viewport'
  import PageScrollbar from '$lib/components/layout/page-scrollbar.svelte'
  import Menu from '$lib/components/navigation/menu/menu.svelte'
  import { set_menu_state } from '$lib/components/navigation/menu/state'
  import { listen_for_content_updates } from '$lib/content/hmr.client'
  import { set_site_config } from '$lib/content/site'
  import {
    locale_context,
    set_locale as set_locale_context,
  } from '$lib/i18n/context'
  import { default_locale } from '$lib/i18n/locales'
  import { locale_state, restore_locale } from '$lib/i18n/state.svelte'
  import { translate } from '$lib/i18n/translate'
  import { site_href } from '$lib/navigation/path'
  import { onMount, type Snippet } from 'svelte'
  import { SvelteTheme } from 'svelte-themes'

  import type { LayoutData } from './$types'

  interface Props {
    children: Snippet
    data: LayoutData
  }

  const { children, data }: Props = $props()

  const themes = ['light', 'dark', 'system'] as const
  const home_path = resolve('/')
  const menu = $state({
    is_open: false,
  })
  // Site copy (menu, footer, pagination) ships for every locale, so switching
  // language is instant and needs no per-request rendering.
  const site = {
    get current() {
      return data.sites[locale_state.current] ?? data.sites[default_locale]
    },
  }
  const skip_label = $derived(
    translate(locale_state.current, 'nav_skip'),
  )

  set_menu_state(menu)
  set_site_config(site)
  set_locale_context(locale_context(() => locale_state.current))
  install_view_transitions((navigation) => {
    const touches_home =
      navigation.from?.url.pathname === home_path ||
      navigation.to?.url.pathname === home_path

    const compact_viewport = window.matchMedia(
      compact_viewport_query,
    ).matches
    return !menu.is_open && (!touches_home || !compact_viewport)
  })
  onMount(() => {
    restore_locale()
    listen_for_content_updates()
  })
</script>

<svelte:head>
  <link
    rel="alternate"
    type="application/atom+xml"
    title={site.current.footer.atom_label}
    href={site_href(site.current.footer.atom_href)}
  />
  <link
    rel="alternate"
    type="application/rss+xml"
    title={site.current.footer.rss_label}
    href={site_href(site.current.footer.rss_href)}
  />
</svelte:head>

<SvelteTheme attribute="class" defaultTheme="system" {themes}>
  <a class="skip-link" href="#main-content">{skip_label}</a>
  <Menu />
  {@render children()}
  <PageScrollbar />
</SvelteTheme>
