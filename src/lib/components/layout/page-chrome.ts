import type { HeadingEntry } from '$lib/content/headings'
import { createContext } from 'svelte'

export interface PageChrome {
  content_active: boolean
  stage_progress: number
  toc: readonly HeadingEntry[]
  /**
   * Whether this page offers its headings as a table of contents. Pages whose
   * only heading is their own title (about, kuiper) leave it false: a one-item
   * list is noise, not navigation.
   */
  toc_enabled: boolean
}

export const [get_page_chrome, set_page_chrome] =
  createContext<PageChrome>()
