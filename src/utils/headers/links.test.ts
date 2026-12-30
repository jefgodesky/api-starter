import { describe, it, expect } from 'vitest'
import createLinks from './links.ts'

describe('createLinks', () => {
  it('creates several links', () => {
    const a = { url: 'https://test.com/a', rel: 'external' }
    const b = { url: 'https://test.com/b', rel: 'external', b: '2' }
    const actual = createLinks(a, b)
    expect(actual).toBe(`<${a.url}>; rel="${a.rel}", <${b.url}>; rel="${b.rel}"; b="2"`)
  })

  it('skips a link with no URL', () => {
    const a = { url: 'https://test.com/a', rel: 'external' }
    const b = { rel: 'external', b: '2' }
    const actual = createLinks(a, b)
    expect(actual).toBe(`<${a.url}>; rel="${a.rel}"`)
  })
})
