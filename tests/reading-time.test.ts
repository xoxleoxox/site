import { describe, expect, it } from 'vitest'

import type { Node } from 'comark'

import { reading_minutes } from '$lib/content/reading-time'

function paragraph(text: string): Node {
  return ['p', {}, text]
}

describe('reading_minutes', () => {
  it('never reports less than a minute, even for empty input', () => {
    expect(reading_minutes([])).toBe(1)
    expect(reading_minutes([paragraph('   ')])).toBe(1)
  })

  it('counts Chinese by characters', () => {
    // 400 characters per minute, so 800 characters is about two minutes.
    const text = '文'.repeat(800)
    expect(reading_minutes([paragraph(text)])).toBe(2)
  })

  it('counts Latin text by words', () => {
    // 220 words per minute, so 440 words is about two minutes.
    const text = Array.from({ length: 440 }, () => 'word').join(' ')
    expect(reading_minutes([paragraph(text)])).toBe(2)
  })

  it('adds both scripts in mixed text', () => {
    const chinese = '文'.repeat(400) // one minute
    const latin = Array.from({ length: 110 }, () => 'word').join(' ') // half a minute
    expect(reading_minutes([paragraph(chinese), paragraph(latin)])).toBe(2)
  })

  it('ignores code blocks and images', () => {
    const nodes: Node[] = [
      paragraph('短'),
      ['pre', {}, Array.from({ length: 400 }, () => 'code').join(' ')],
      ['img', { src: '/cover.jpg', alt: 'x'.repeat(400) }],
    ]
    expect(reading_minutes(nodes)).toBe(1)
  })

  it('walks nested inline markup and lists', () => {
    const nodes: Node[] = [
      [
        'ul',
        {},
        ['li', {}, ['strong', {}, '文'.repeat(400)], ' 后面还有一点文字'],
      ],
    ]
    // 400 CJK characters is one minute; the extra phrase rounds down to 1.
    expect(reading_minutes(nodes)).toBe(1)
  })
})
