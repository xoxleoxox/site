<script lang="ts">
  import { get_locale } from '$lib/i18n/context'
  import { locale_labels, locale_names, locales } from '$lib/i18n/locales'
  import {
    locale_state,
    persist_locale,
    set_locale,
  } from '$lib/i18n/state.svelte'

  interface Props {
    /** `page` uses a popover list; `button` cycles languages in place. */
    variant?: 'page' | 'button'
  }

  const { variant = 'page' }: Props = $props()
  const i18n = get_locale()
  let open = $state(false)
  let container = $state<HTMLDivElement>()

  const current_label = $derived(locale_labels[locale_state.current])
  const next_locale = $derived(
    locales[(locales.indexOf(locale_state.current) + 1) % locales.length] ??
      locales[0],
  )
  const next_label = $derived(locale_names[locale_state.current][next_locale])

  function choose(next: (typeof locales)[number]) {
    set_locale(next)
    persist_locale(next)
    open = false
  }

  function cycle() {
    choose(next_locale)
  }

  function close_on_outside(event: PointerEvent) {
    if (!open) return
    if (event.target instanceof Node && container?.contains(event.target)) {
      return
    }
    open = false
  }
</script>

<svelte:window onpointerdown={close_on_outside} />

{#if variant === 'button'}
  <button
    type="button"
    class="language-cycle"
    aria-label={i18n.t('language_switch', { language: next_label })}
    title={i18n.t('language_switch', { language: next_label })}
    onclick={cycle}
  >
    <span class="i-ri-translate-2" aria-hidden="true"></span>
    <span class="language-code" aria-hidden="true"
      >{locale_state.current.toUpperCase()}</span
    >
  </button>
{:else}
  <div bind:this={container} class="language-switch">
    <button
      type="button"
      class="language-trigger"
      aria-expanded={open}
      aria-haspopup="listbox"
      aria-label={i18n.t('language_label')}
      title={i18n.t('language_label')}
      onclick={() => (open = !open)}
    >
      <span class="i-ri-translate-2" aria-hidden="true"></span>
      <span class="language-label">{current_label}</span>
    </button>

    {#if open}
      <ul class="language-list" role="listbox" aria-label={i18n.t('language_label')}>
        {#each locales as locale}
          <li>
            <button
              type="button"
              class="language-option"
              class:is-current={locale === locale_state.current}
              aria-selected={locale === locale_state.current}
              role="option"
              onclick={() => choose(locale)}
            >
              {locale_labels[locale]}
            </button>
          </li>
        {/each}
      </ul>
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
    min-width: 8rem;
    margin: 0;
    padding: 0.25rem;
    border: 1px solid var(--color-boundary);
    background-color: var(--color-paper-prime);
    list-style: none;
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

  .language-cycle {
    display: grid;
    width: 100%;
    height: 100%;
    min-width: 0;
    padding: 0;
    cursor: pointer;
    border: 0;
    color: inherit;
    background: transparent;
    font-size: 0.5625rem;
    font-weight: 600;
    grid-auto-flow: column;
    place-items: center;
    gap: 0.125rem;
    transition:
      background-color var(--dur-micro) var(--ease-out),
      color var(--dur-micro) var(--ease-out);
  }

  .language-cycle span[class^='i-'] {
    width: 0.75rem;
    height: 0.75rem;
    opacity: 0.72;
  }

  .language-code {
    font-size: 0.5rem;
    letter-spacing: 0.06em;
    line-height: 1;
  }

  @media (hover: hover) {
    .language-cycle:hover {
      color: var(--color-paper-prime);
      background-color: var(--color-text);
    }
  }

  .language-cycle:focus-visible {
    outline: 2px solid var(--color-focus);
    outline-offset: -2px;
  }

  @media (prefers-reduced-motion: reduce) {
    .language-trigger,
    .language-option,
    .language-cycle {
      transition-duration: 1ms;
    }
  }
</style>
