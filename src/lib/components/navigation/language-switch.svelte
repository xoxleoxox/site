<script lang="ts">
  import { get_locale } from '$lib/i18n/context'
  import { locale_labels, locale_names, locales } from '$lib/i18n/locales'
  import {
    locale_state,
    persist_locale,
    set_locale,
  } from '$lib/i18n/state.svelte'

  interface Props {
    /**
     * `menu` is the desktop popover. `action` is a rail button that only shows
     * an icon; the surrounding rail opens the language panel for it.
     */
    variant?: 'menu' | 'action'
    /** Required for `action`: click handler supplied by the rail. */
    on_activate?: () => void
    expanded?: boolean
    controls?: string
  }

  const {
    variant = 'menu',
    on_activate,
    expanded,
    controls,
  }: Props = $props()
  const i18n = get_locale()
  let open = $state(false)
  let container = $state<HTMLDivElement>()
  let trigger = $state<HTMLButtonElement>()

  const current_label = $derived(locale_labels[locale_state.current])

  function choose(next: (typeof locales)[number]) {
    set_locale(next)
    persist_locale(next)
    close()
  }

  function close(restore_focus = false) {
    open = false
    if (restore_focus) trigger?.focus()
  }

  function toggle() {
    open = !open
  }

  /**
   * A plain menu button: Escape closes and returns focus, and the first item
   * receives focus on open. Language options are ordinary buttons, so Tab and
   * Enter already work without promising listbox semantics we do not implement.
   */
  function on_keydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      close(true)
      return
    }

    if (event.key === 'ArrowDown' && !open) {
      event.preventDefault()
      open = true
      queueMicrotask(() => {
        container?.querySelector<HTMLButtonElement>('.language-option')?.focus()
      })
    }
  }

  function close_on_outside(event: PointerEvent) {
    if (!open) return
    if (event.target instanceof Node && container?.contains(event.target)) {
      return
    }
    close()
  }
</script>

<svelte:window onpointerdown={close_on_outside} />

{#if variant === 'action'}
  <button
    type="button"
    aria-controls={controls}
    aria-expanded={expanded}
    aria-label={i18n.t('language_label')}
    class="language-action"
    title={`${i18n.t('language_label')}：${current_label}`}
    onclick={on_activate}
  >
    <span class="i-ri-global-line" aria-hidden="true"></span>
  </button>
{:else}
  <div
    bind:this={container}
    class="language-switch"
    onkeydown={on_keydown}
    role="presentation"
  >
    <button
      bind:this={trigger}
      type="button"
      class="language-trigger"
      aria-expanded={open}
      aria-label={i18n.t('language_label')}
      title={i18n.t('language_label')}
      onclick={toggle}
    >
      <span class="language-label">{current_label}</span>
      <span class="i-ri-global-line" aria-hidden="true"></span>
    </button>

    {#if open}
      <div class="language-list" role="group" aria-label={i18n.t('language_label')}>
        {#each locales as locale}
          <button
            type="button"
            class="language-option"
            class:is-current={locale === locale_state.current}
            aria-current={locale === locale_state.current ? 'true' : undefined}
            onclick={() => choose(locale)}
          >
            {locale_labels[locale]}
          </button>
        {/each}
      </div>
    {/if}
  </div>
{/if}

<style>
  .language-switch {
    position: relative;
    display: inline-flex;
    flex: none;
    align-items: center;
    align-self: stretch;
  }

  .language-trigger {
    display: inline-flex;
    height: var(--header-block-size);
    padding-inline: 0.75rem;
    cursor: pointer;
    border: 0;
    border-inline-start: 1px solid var(--header-latch-rule);
    color: var(--header-ink);
    background-color: transparent;
    align-items: center;
    gap: 0.375rem;
    transition:
      background-color var(--dur-micro) var(--ease-out),
      color var(--dur-micro) var(--ease-out);
  }

  .language-trigger span[class^='i-'] {
    width: 1rem;
    height: 1rem;
    flex: none;
    opacity: 0.72;
  }

  .language-label {
    font-size: 0.6875rem;
    font-weight: 500;
    letter-spacing: 0.08em;
    line-height: 1;
    white-space: nowrap;
  }

  .language-list {
    position: absolute;
    top: 100%;
    right: 0;
    z-index: 60;
    display: grid;
    min-width: 8rem;
    padding: 0.25rem;
    border: 1px solid var(--color-boundary);
    background-color: var(--color-paper-prime);
  }

  .language-option {
    display: block;
    width: 100%;
    padding: 0.5rem 0.625rem;
    cursor: pointer;
    border: 0;
    color: var(--color-text-secondary);
    background-color: transparent;
    font-size: 0.75rem;
    line-height: 1.2;
    text-align: start;
    white-space: nowrap;
  }

  .language-option.is-current {
    color: var(--color-text);
  }

  @media (hover: hover) {
    .language-trigger:hover,
    .language-option:hover {
      background-color: var(--header-latch-hover);
    }

    .language-trigger:hover span[class^='i-'] {
      opacity: 1;
    }

    .language-option:hover {
      color: var(--color-text);
    }
  }

  .language-trigger:focus-visible,
  .language-option:focus-visible {
    outline: 2px solid var(--color-focus);
    outline-offset: -2px;
  }

  /* Rail button: one icon, same geometry as the neighbouring rail actions. */
  .language-action {
    box-sizing: border-box;
    display: grid;
    width: 100%;
    height: 100%;
    min-width: 0;
    padding: 0;
    cursor: pointer;
    border: 0;
    color: inherit;
    background-color: transparent;
    place-items: center;
    transition:
      background-color var(--dur-micro) var(--ease-out),
      color var(--dur-micro) var(--ease-out);
  }

  .language-action span[class^='i-'] {
    width: 1rem;
    height: 1rem;
    opacity: 0.72;
    transition: opacity var(--dur-micro) var(--ease-out);
  }

  @media (hover: hover) {
    .language-action:hover {
      color: var(--color-paper-prime);
      background-color: var(--color-text);
    }

    .language-action:hover span[class^='i-'] {
      opacity: 1;
    }

    .language-action:active {
      color: var(--color-paper-prime);
      background-color: var(--color-text);
    }
  }

  .language-action:focus-visible {
    outline: 2px solid var(--color-focus);
    outline-offset: -2px;
  }

  @media (width < 40rem) {
    .language-action {
      -webkit-tap-highlight-color: transparent;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .language-trigger,
    .language-option,
    .language-action,
    .language-action span[class^='i-'] {
      transition-duration: 1ms;
    }
  }
</style>
