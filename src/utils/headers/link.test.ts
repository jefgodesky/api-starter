import { describe, it, expect } from 'vitest'
import createLink from './link.ts'

describe('createLinks', () => {
  const url = 'http://test.com/example?a=1'
  const rel = 'external'

  it('formats a link', () => {
    const expected = `<${url}>; rel="${rel}"`
    expect(createLink(url, { rel })).toBe(expected)
  })

  it('doesn’t need params', () => {
    expect(createLink(url)).toBe(`<${url}>`)
  })

  it('can take additional parameters', () => {
    const expected = `<${url}>; rel="${rel}"; a="1"`
    expect(createLink(url, { rel, a: '1' })).toBe(expected)
  })
})
