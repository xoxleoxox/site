<script lang="ts">
  import type { EntryCollection } from '$lib/content/entries'

  interface EntryLink {
    collection: EntryCollection
    id: string
    title: string
  }

  interface Props {
    next?: EntryLink
    previous?: EntryLink
    label: string
    next_label: string
    previous_label: string
    href_for: (entry: EntryLink) => string
  }

  let { next, previous, label, next_label, previous_label, href_for }: Props =
    $props()
</script>

{#if previous || next}
  <nav class="entry-nav" aria-label={label}>
    {#if previous}
      <a class="entry-nav-link is-previous" href={href_for(previous)} rel="prev">
        <span class="entry-nav-label">
          <span class="i-ri-arrow-left-line" aria-hidden="true"></span>
          {previous_label}
        </span>
        <span class="entry-nav-title">{previous.title}</span>
      </a>
    {:else}
      <span class="entry-nav-spacer" aria-hidden="true"></span>
    {/if}

    {#if next}
      <a class="entry-nav-link is-next" href={href_for(next)} rel="next">
        <span class="entry-nav-label">
          {next_label}
          <span class="i-ri-arrow-right-line" aria-hidden="true"></span>
        </span>
        <span class="entry-nav-title">{next.title}</span>
      </a>
    {/if}
  </nav>
{/if}

<style>
  .entry-nav {
    display: grid;
    width: 100%;
    margin-top: clamp(3rem, 7vw, 4.5rem);
    padding-top: clamp(1.5rem, 3vw, 2rem);
    border-top: 1px solid var(--color-boundary);
    gap: clamp(1rem, 4vw, 3rem);
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .entry-nav-link {
    display: grid;
    min-width: 0;
    gap: 0.375rem;
    color: var(--color-text-secondary);
    text-decoration: none;
    transition: color var(--dur-short) var(--ease-out);
  }

  .entry-nav-link.is-next {
    text-align: end;
  }

  .entry-nav-label {
    display: inline-flex;
    color: var(--color-muted);
    font-family: var(--font-stack-sans);
    font-size: 0.625rem;
    font-weight: 500;
    letter-spacing: 0.08em;
    line-height: 1.2;
    text-transform: uppercase;
    align-items: center;
    gap: 0.375rem;
  }

  .is-next .entry-nav-label {
    justify-content: flex-end;
  }

  .entry-nav-label span[class^='i-'] {
    width: 0.875rem;
    height: 0.875rem;
    flex: none;
  }

  .entry-nav-title {
    display: block;
    overflow: hidden;
    color: var(--color-text);
    font-family: var(--font-stack-serif);
    font-size: clamp(0.9375rem, 1.5vw, 1.0625rem);
    font-weight: 700;
    letter-spacing: 0;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }

  @media (hover: hover) {
    .entry-nav-link:hover .entry-nav-title {
      color: var(--color-text-link);
    }
  }

  .entry-nav-link:focus-visible {
    outline: 2px solid var(--color-focus);
    outline-offset: 2px;
  }

  @media (width < 40rem) {
    .entry-nav {
      grid-template-columns: minmax(0, 1fr);
      gap: 1.25rem;
    }

    .entry-nav-link.is-next {
      text-align: start;
    }

    .is-next .entry-nav-label {
      justify-content: flex-start;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .entry-nav-link {
      transition: none;
    }
  }
</style>
