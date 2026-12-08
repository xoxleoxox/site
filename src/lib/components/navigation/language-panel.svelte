<script lang="ts">
  import { get_locale } from '$lib/i18n/context'
  import { locale_labels, locales } from '$lib/i18n/locales'
  import {
    locale_state,
    persist_locale,
    set_locale,
  } from '$lib/i18n/state.svelte'

  interface Props {
    on_close: () => void
  }

  const { on_close }: Props = $props()
  const i18n = get_locale()

  function choose(next: (typeof locales)[number]) {
    set_locale(next)
    persist_locale(next)
    on_close()
  }
</script>

<div class="language-panel">
  <p class="label">{i18n.t('language_label')}</p>
  <ul class="options">
    {#each locales as locale}
      <li>
        <button
          type="button"
          class="option"
          class:is-current={locale === locale_state.current}
          aria-current={locale === locale_state.current ? 'true' : undefined}
          onclick={() => choose(locale)}
        >
          <span aria-hidden="true" class="marker"></span>
          <span class="title">{locale_labels[locale]}</span>
          {#if locale === locale_state.current}
            <span aria-hidden="true" class="i-ri-check-line check"></span>
          {/if}
        </button>
      </li>
    {/each}
  </ul>
</div>

<style>
  .language-panel {
    display: grid;
    min-width: 0;
    gap: 0.875rem;
  }

  .label {
    margin: 0 0 0.5rem;
    color: var(--color-muted);
    font-size: 0.625rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    line-height: 1;
    text-transform: uppercase;
  }

  .options {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .options li {
    min-width: 0;
  }

  .option {
    display: flex;
    width: 100%;
    min-width: 0;
    min-height: 2.125rem;
    padding-inline: 0.25rem;
    cursor: pointer;
    border: 0;
    color: var(--color-text-secondary);
    background: transparent;
    align-items: center;
    gap: 0.625rem;
    text-align: start;
    transition:
      color var(--dur-micro) var(--ease-out),
      background-color var(--dur-micro) var(--ease-out);
  }

  .marker {
    width: 0.375rem;
    height: 2px;
    flex: none;
    background: var(--color-guide);
  }

  .title {
    min-width: 0;
    flex: 1;
    overflow: hidden;
    font-size: 0.8125rem;
    line-height: 1.3;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .check {
    width: 0.875rem;
    height: 0.875rem;
    flex: none;
    color: var(--color-text);
  }

  .option.is-current {
    color: var(--color-text);
  }

  .option.is-current .marker {
    background: var(--color-text);
  }

  @media (hover: hover) {
    .option:hover {
      color: var(--color-text);
      background-color: color-mix(
        in oklab,
        var(--color-text) 5%,
        transparent
      );
    }

    .option:hover .marker {
      background: var(--color-text);
    }
  }

  .option:focus-visible {
    outline: 2px solid var(--color-focus);
    outline-offset: 0.125rem;
  }

  @media (prefers-reduced-motion: reduce) {
    .option {
      transition: none;
    }
  }
</style>
