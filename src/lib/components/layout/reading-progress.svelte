<script lang="ts">
  import { get_page_chrome } from '$lib/components/layout/page-chrome'

  interface Props {
    /** The article element the progress bar tracks. */
    target?: HTMLElement
  }

  let { target }: Props = $props()
  const chrome = get_page_chrome()
  let progress = $state(0)
  let visible = $state(false)

  /**
   * Reading progress of the article itself: 0 when its first line reaches the
   * top of the viewport, 1 when its last line does. Anchoring to the article
   * (not the document) keeps the bar honest on pages with a header, comments
   * or neighbouring-entry links below the text.
   */
  function read(element: HTMLElement) {
    const rect = element.getBoundingClientRect()
    const scrollable = rect.height - window.innerHeight
    if (rect.height <= 0) return { progress: 0, visible: false }

    // The article may be shorter than the viewport; then there is no travel.
    if (scrollable <= 1) return { progress: 0, visible: false }

    const scrolled = -rect.top
    const ratio = Math.min(1, Math.max(0, scrolled / scrollable))
    return { progress: ratio, visible: scrolled >= 0 && ratio < 1 }
  }

  $effect(() => {
    if (!target) return

    let frame: number | undefined
    const update = () => {
      frame = undefined
      const { progress: next_progress, visible: next_visible } = read(target)
      progress = next_progress
      visible = next_visible && chrome.content_active
    }
    const schedule = () => {
      if (frame !== undefined) return
      frame = requestAnimationFrame(update)
    }

    const observer = new ResizeObserver(schedule)
    observer.observe(target)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    update()

    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  })

</script>

<!--
  Decorative: this tracks scroll position, which changes continuously. Exposing
  it as a progressbar would make a screen reader re-announce on every scroll,
  and the ancestor `aria-hidden` would strip the semantics anyway. The visible
  progress is a convenience for sighted readers; the article's own headings
  carry the structure.
-->
<div
  class="reading-progress"
  class:is-visible={visible}
  style:--reading-progress={progress}
  aria-hidden="true"
>
  <div class="reading-progress-fill"></div>
</div>

<style>
  .reading-progress {
    position: fixed;
    top: var(--header-block-size);
    left: 50%;
    z-index: 51;
    width: min(100%, var(--frame-measure));
    height: 2px;
    overflow: hidden;
    opacity: 0;
    pointer-events: none;
    transform: translateX(-50%);
    transition: opacity var(--dur-short) var(--ease-out);
  }

  .reading-progress.is-visible {
    opacity: 1;
  }

  .reading-progress-fill {
    width: calc(var(--reading-progress) * 100%);
    height: 100%;
    background-color: color-mix(
      in oklab,
      var(--color-text) 58%,
      transparent
    );
  }

  @media (width < 40rem) {
    .reading-progress {
      top: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .reading-progress {
      transition: none;
    }
  }

  @media print {
    .reading-progress {
      display: none;
    }
  }
</style>
