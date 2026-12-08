<script lang="ts">
  import type { ShelfBook } from '$lib/content/bangumi.server'
  import { get_locale } from '$lib/i18n/context'

  interface Props {
    books: ShelfBook[]
    empty: string
    label: string
  }

  let { books, empty, label }: Props = $props()
  const i18n = get_locale()

  function cover_alt(book: ShelfBook) {
    return i18n.t('shelf_cover', { title: book.title })
  }
</script>

<section class="shelf-group" aria-label={label}>
  <h2>{label}<span class="count">{books.length}</span></h2>

  {#if books.length}
    <ul class="shelf">
      {#each books as book (book.id)}
        <li>
          <a
            class="book"
            href={`https://bgm.tv/subject/${book.id}`}
            rel="noopener noreferrer"
            target="_blank"
          >
            <span class="book-cover">
              {#if book.cover}
                <img
                  alt={cover_alt(book)}
                  decoding="async"
                  loading="lazy"
                  src={book.cover}
                />
              {:else}
                <span class="book-cover-empty">{book.title.slice(0, 1)}</span>
              {/if}
            </span>

            <span class="book-copy">
              <span class="book-title">{book.title}</span>
              {#if book.original_title && book.original_title !== book.title}
                <span class="book-original">{book.original_title}</span>
              {/if}
              <span class="book-meta">
                {#if book.progress}
                  <span>{book.progress}</span>
                {/if}
                {#if book.rating}
                  <span class="book-rating">{book.rating} 分</span>
                {/if}
                {#if book.date}
                  <span>{book.date}</span>
                {/if}
              </span>
            </span>
          </a>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="shelf-empty">{empty}</p>
  {/if}
</section>

<style>
  .shelf-group {
    margin-top: clamp(2.5rem, 6vw, 4rem);
  }

  h2 {
    display: flex;
    margin: 0 0 1.25rem;
    color: var(--color-text);
    font-family: var(--font-stack-serif);
    font-size: 1.125rem;
    font-weight: 700;
    letter-spacing: 0;
    line-height: 1.3;
    align-items: baseline;
    gap: 0.625rem;
  }

  .count {
    color: var(--color-muted);
    font-family: var(--font-stack-sans);
    font-size: 0.625rem;
    font-variant-numeric: tabular-nums;
    font-weight: 500;
    letter-spacing: 0.08em;
  }

  .shelf {
    display: grid;
    margin: 0;
    padding: 0;
    gap: clamp(0.875rem, 2vw, 1.25rem);
    grid-template-columns: repeat(auto-fill, minmax(8.5rem, 1fr));
    list-style: none;
  }

  .book {
    display: grid;
    min-width: 0;
    gap: 0.5rem;
    color: inherit;
    text-decoration: none;
  }

  .book-cover {
    display: grid;
    overflow: hidden;
    aspect-ratio: 3 / 4;
    border: 1px solid var(--color-boundary);
    background-color: var(--color-paper-prime);
    place-items: center;
  }

  .book-cover img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform var(--dur-short) var(--ease-out);
  }

  .book-cover-empty {
    color: var(--color-muted);
    font-family: var(--font-stack-serif);
    font-size: 1.5rem;
  }

  .book-copy {
    display: grid;
    min-width: 0;
    gap: 0.2rem;
  }

  .book-title {
    display: -webkit-box;
    overflow: hidden;
    color: var(--color-text);
    font-size: 0.8125rem;
    font-weight: 600;
    line-clamp: 2;
    line-height: 1.35;
    text-overflow: ellipsis;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }

  .book-original {
    overflow: hidden;
    color: var(--color-muted);
    font-size: 0.6875rem;
    line-height: 1.3;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .book-meta {
    display: flex;
    flex-wrap: wrap;
    color: var(--color-muted);
    font-size: 0.625rem;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.04em;
    line-height: 1.35;
    gap: 0.125rem 0.5rem;
  }

  .book-rating {
    color: var(--color-text-link);
  }

  .shelf-empty {
    margin: 0;
    color: var(--color-muted);
    font-size: 0.8125rem;
    line-height: 1.6;
  }

  @media (hover: hover) {
    .book:hover .book-cover img {
      transform: scale(1.03);
    }

    .book:hover .book-title {
      color: var(--color-text-link);
    }
  }

  .book:focus-visible .book-cover {
    outline: 2px solid var(--color-focus);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    .book-cover img {
      transition: none;
    }
  }
</style>
