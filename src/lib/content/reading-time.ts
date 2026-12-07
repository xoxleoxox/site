import type { Node } from 'comark'

/**
 * Rough reading time, in minutes. Chinese and Japanese are counted per
 * character (about 400 per minute), Latin text per word (about 220 per
 * minute); mixed text adds both, which is close enough for a display hint.
 */
const cjk_chars_per_minute = 400
const words_per_minute = 220

const cjk_pattern = /[\u3400-\u4dbf\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/gu

function is_element(node: Node): node is [string, Record<string, unknown>, ...Node[]] {
  return Array.isArray(node) && typeof node[0] === 'string'
}

function collect_text(nodes: Node[]): string {
  let text = ''
  for (const node of nodes) {
    if (typeof node === 'string') {
      text += ` ${node} `
      continue
    }
    if (!is_element(node)) continue
    const [tag, , ...children] = node
    // Code blocks and images carry no prose worth timing.
    if (tag === 'pre' || tag === 'img') continue
    text += collect_text(children)
  }
  return text
}

export function reading_minutes(nodes: Node[]) {
  const text = collect_text(nodes)
  const cjk = text.match(cjk_pattern)?.length ?? 0
  const words = text
    .replace(cjk_pattern, ' ')
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word)).length

  const minutes = cjk / cjk_chars_per_minute + words / words_per_minute
  return Math.max(1, Math.round(minutes))
}
