import type { HeadingEntry } from '$lib/content/headings'
import { createContext } from 'svelte'

export interface PageChrome {
  content_active: boolean
  stage_progress: number
  toc: readonly HeadingEntry[]
  /**
   * Whether this page shows its headings as a table of contents. Set by the
   * library layout only: the home page has headings in its prose but no rail,
   * so tools that expose a TOC must not offer one there.
   */
  toc_enabled: boolean
}

export const [get_page_chrome, set_page_chrome] =
  createContext<PageChrome>()
