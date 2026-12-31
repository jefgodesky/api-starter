import { describe, afterEach, it, expect, vi } from 'vitest'
import parseLink from '../testing/link.ts'
import { type PageLimits } from './calc.ts'

describe('getPaginationLinks', () => {
  const setEnv = async (
    pageSize: number = 10
  ): Promise<(base: URL, limits: PageLimits, pageSize?: number) => string> => {
    vi.resetModules()
    vi.stubEnv('DEFAULT_PAGE_SIZE', pageSize.toString())
    return (await import('./links.ts')).default
  }

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('returns pagination links for the first page', async () => {
    const getPaginationLinks = await setEnv()
    const limits: PageLimits = { first: 0, next: 10, last: 90 }
    const actual = getPaginationLinks(new URL('https://test.com/path'), limits)
    expect(parseLink(actual)).toEqual([
      { url: 'https://test.com/path', rel: 'first' },
      { url: 'https://test.com/path?i=10', rel: 'next' },
      { url: 'https://test.com/path?i=90', rel: 'last' }
    ])
  })

  it('returns pagination links for the second page', async () => {
    const getPaginationLinks = await setEnv()
    const limits: PageLimits = { first: 0, prev: 0, next: 20, last: 90 }
    const actual = getPaginationLinks(new URL('https://test.com/path?i=10'), limits)
    expect(parseLink(actual)).toEqual([
      { url: 'https://test.com/path', rel: 'first' },
      { url: 'https://test.com/path', rel: 'prev' },
      { url: 'https://test.com/path?i=20', rel: 'next' },
      { url: 'https://test.com/path?i=90', rel: 'last' }
    ])
  })

  it('returns pagination links for a page in the middle', async () => {
    const getPaginationLinks = await setEnv()
    const limits: PageLimits = { first: 0, prev: 40, next: 60, last: 90 }
    const actual = getPaginationLinks(new URL('https://test.com/path'), limits)
    expect(parseLink(actual)).toEqual([
      { url: 'https://test.com/path', rel: 'first' },
      { url: 'https://test.com/path?i=40', rel: 'prev' },
      { url: 'https://test.com/path?i=60', rel: 'next' },
      { url: 'https://test.com/path?i=90', rel: 'last' }
    ])
  })

  it('returns pagination links for the last page', async () => {
    const getPaginationLinks = await setEnv()
    const limits: PageLimits = { first: 0, prev: 80, last: 90 }
    const actual = getPaginationLinks(new URL('https://test.com/path'), limits)
    expect(parseLink(actual)).toEqual([
      { url: 'https://test.com/path', rel: 'first' },
      { url: 'https://test.com/path?i=80', rel: 'prev' },
      { url: 'https://test.com/path?i=90', rel: 'last' }
    ])
  })

  it('handles non-default page sizes', async () => {
    const getPaginationLinks = await setEnv()
    const limits: PageLimits = { first: 0, prev: 20, next: 60, last: 90 }
    const actual = getPaginationLinks(new URL('https://test.com/path'), limits, 20)
    expect(parseLink(actual)).toEqual([
      { url: 'https://test.com/path?n=20', rel: 'first' },
      { url: 'https://test.com/path?i=20&n=20', rel: 'prev' },
      { url: 'https://test.com/path?i=60&n=20', rel: 'next' },
      { url: 'https://test.com/path?i=90&n=20', rel: 'last' }
    ])
  })

  it('preserves other parameters', async () => {
    const getPaginationLinks = await setEnv()
    const limits: PageLimits = { first: 0, prev: 40, next: 60, last: 90 }
    const actual = getPaginationLinks(new URL('https://test.com/path?a=1&b=2&i=50'), limits)
    expect(parseLink(actual)).toEqual([
      { url: 'https://test.com/path?a=1&b=2', rel: 'first' },
      { url: 'https://test.com/path?a=1&b=2&i=40', rel: 'prev' },
      { url: 'https://test.com/path?a=1&b=2&i=60', rel: 'next' },
      { url: 'https://test.com/path?a=1&b=2&i=90', rel: 'last' }
    ])
  })
})
