import { describe, it, expect } from 'vitest'
import parseLink from './link.ts'

describe('parseLink', () => {
  it('parses a Link header', () => {
    const link = '<https://api.example.com/issues?page=2>; rel="prev", <https://api.example.com/issues?page=4>; rel="next", <https://api.example.com/issues?page=10>; rel="last", <https://api.example.com/issues?page=1>; rel="first"'
    const actual = parseLink(link)
    expect(actual).toEqual([
      { url: 'https://api.example.com/issues?page=2', rel: 'prev' },
      { url: 'https://api.example.com/issues?page=4', rel: 'next' },
      { url: 'https://api.example.com/issues?page=10', rel: 'last' },
      { url: 'https://api.example.com/issues?page=1', rel: 'first' }
    ])
  })

  it('can parse additional parameters', () => {
    const link = '</style.css>; rel=preload; as=style; fetchpriority="high"'
    const actual = parseLink(link)
    expect(actual).toEqual([
      { url: '/style.css', rel: 'preload', params: { as: 'style', fetchpriority: 'high' } }
    ])
  })
})
