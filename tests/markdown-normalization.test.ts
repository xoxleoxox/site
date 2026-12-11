import { describe, expect, it } from 'vitest'

import { normalize_markdown } from '$lib/content/markdown-normalization'

/**
 * The normalizer keeps CJK and Latin text readable when a paragraph mixes
 * scripts: no space next to Chinese punctuation, exactly one space between a
 * Chinese character and a Latin word.
 */
describe('normalize_markdown', () => {
  it('puts one space between Chinese and Latin text', () => {
    expect(normalize_markdown('中文English')).toBe('中文 English')
    expect(normalize_markdown('English中文')).toBe('English 中文')
  })

  it('drops the space before Chinese punctuation', () => {
    expect(normalize_markdown('你好 ，世界')).toBe('你好，世界')
    expect(normalize_markdown('结束 。')).toBe('结束。')
  })

  it('drops spaces just inside Chinese brackets', () => {
    expect(normalize_markdown('（ 中文 ）')).toBe('（中文）')
    expect(normalize_markdown('【 标题 】')).toBe('【标题】')
  })

  it('leaves pure Latin text alone', () => {
    expect(normalize_markdown('Hello  world')).toBe('Hello  world')
  })

  it('does not touch fenced code blocks', () => {
    const source = ['```', 'const a = 中文English', '```'].join('\n')
    expect(normalize_markdown(source)).toContain('const a = 中文English')
  })

  it('keeps escaped characters intact', () => {
    expect(normalize_markdown('\\*not emphasis\\*')).toBe('\\*not emphasis\\*')
  })

  it('keeps inline code as one unit', () => {
    expect(normalize_markdown('用 `npm run build` 构建')).toBe(
      '用 `npm run build` 构建',
    )
  })
})
