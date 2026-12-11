import { describe, expect, it } from 'vitest'

import type { Node } from 'comark'

import { ensure_heading_ids, extract_headings } from '$lib/content/headings'

/** An element's second slot holds attributes, but the type also allows text. */
function attributes_of(node: Node | undefined) {
  const attributes = node?.[0] === undefined ? undefined : (node as unknown[])[1]
  return typeof attributes === 'object' ? (attributes as Record<string, unknown>) : undefined
}

describe('ensure_heading_ids', () => {
  it('slugs Latin headings', () => {
    const nodes: Node[] = [['h2', {}, 'Hello World']]
    ensure_heading_ids(nodes)
    expect(attributes_of(nodes[0])).toEqual({ id: 'hello-world' })
  })

  it('keeps explicit ids', () => {
    const nodes: Node[] = [['h2', { id: 'custom' }, 'Hello']]
    ensure_heading_ids(nodes)
    expect(attributes_of(nodes[0])).toEqual({ id: 'custom' })
  })

  it('de-duplicates repeated headings', () => {
    const nodes: Node[] = [
      ['h2', {}, 'Same'],
      ['h2', {}, 'Same'],
      ['h2', {}, 'Same'],
    ]
    ensure_heading_ids(nodes)
    expect(nodes.map((node) => attributes_of(node)?.id)).toEqual([
      'same',
      'same-2',
      'same-3',
    ])
  })

  it('numbers headings that slug to nothing', () => {
    const nodes: Node[] = [['h2', {}, '！！！']]
    ensure_heading_ids(nodes)
    expect(attributes_of(nodes[0])).toEqual({ id: 'section-1' })
  })

  it('assigns ids to nested headings too', () => {
    // An element is [tag, attributes, ...children], so the nested heading is
    // the blockquote's own third slot, not an array of children.
    const nested: Node = ['h3', {}, 'Nested']
    const nodes: Node[] = [['h2', {}, 'Top'], ['blockquote', {}, nested]]
    ensure_heading_ids(nodes)
    expect(attributes_of(nodes[0])).toEqual({ id: 'top' })
    expect(attributes_of(nested as Node)).toEqual({ id: 'nested' })
  })

  it('ignores non-heading elements', () => {
    const nodes: Node[] = [['p', {}, 'text']]
    ensure_heading_ids(nodes)
    expect(attributes_of(nodes[0])).toEqual({})
  })
})

describe('extract_headings', () => {
  it('reports depth, id and text', () => {
    const nodes: Node[] = [
      ['h1', { id: 'one' }, 'First'],
      ['h3', { id: 'two' }, ['strong', {}, 'Second']],
    ]
    expect(extract_headings(nodes)).toEqual([
      { depth: 1, id: 'one', text: 'First' },
      { depth: 3, id: 'two', text: 'Second' },
    ])
  })

  it('skips headings without an id, so the table of contents has no dead links', () => {
    const nodes: Node[] = [['h2', {}, 'No id']]
    expect(extract_headings(nodes)).toEqual([])
  })

  it('does not list the footnotes section heading', () => {
    const nodes: Node[] = [
      ['h2', { id: 'body' }, 'Body'],
      ['section', { class: 'footnotes' }, ['h2', { id: 'notes' }, 'Notes']],
    ]
    expect(extract_headings(nodes).map((entry) => entry.id)).toEqual(['body'])
  })

  it('collapses whitespace in heading text', () => {
    const nodes: Node[] = [['h2', { id: 'x' }, 'A\n   B']]
    expect(extract_headings(nodes)[0]?.text).toBe('A B')
  })
})
