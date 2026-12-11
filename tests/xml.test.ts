import { describe, expect, it } from 'vitest'

import { cdata, escape_xml, feed_iso_date, feed_rfc822_date } from '$lib/server/xml'

describe('escape_xml', () => {
  it('escapes the five XML entities', () => {
    expect(escape_xml(`<a href="x">Tom & Jerry's</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&apos;s&lt;/a&gt;',
    )
  })

  it('leaves text without markup alone', () => {
    expect(escape_xml('普通文本 with latin')).toBe('普通文本 with latin')
  })

  it('escapes an ampersand once, not twice', () => {
    expect(escape_xml('&amp;')).toBe('&amp;amp;')
    expect(escape_xml('&')).toBe('&amp;')
  })
})

describe('feed dates', () => {
  it('builds an ISO timestamp at midnight UTC', () => {
    expect(feed_iso_date('2026-11-25')).toBe('2026-11-25T00:00:00.000Z')
  })

  it('builds an RFC 822 timestamp for RSS', () => {
    expect(feed_rfc822_date('2026-11-25')).toBe('Wed, 25 Nov 2026 00:00:00 GMT')
  })

  it('keeps the calendar day regardless of the host time zone', () => {
    // The date comes from frontmatter as YYYY-MM-DD; formatting must not shift
    // it into the previous day on hosts west of UTC.
    expect(feed_iso_date('2026-01-01')).toBe('2026-01-01T00:00:00.000Z')
    expect(feed_rfc822_date('2026-01-01')).toBe('Thu, 01 Jan 2026 00:00:00 GMT')
  })
})

describe('cdata', () => {
  it('wraps content', () => {
    expect(cdata('<p>hi</p>')).toBe('<![CDATA[<p>hi</p>]]>')
  })

  it('splits a literal closing sequence so the section is not ended early', () => {
    const escaped = cdata('a ]]> b')
    expect(escaped).toBe('<![CDATA[a ]]]]><![CDATA[> b]]>')
    // Still exactly one opening and one closing marker around the payload.
    expect(escaped.match(/\]\]>/g)?.length).toBe(2)
  })

  it('handles several closing sequences', () => {
    expect(cdata('x]]>y]]>z')).toBe(
      '<![CDATA[x]]]]><![CDATA[>y]]]]><![CDATA[>z]]>',
    )
  })
})
