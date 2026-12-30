import { describe, it, expect } from 'vitest'
import env from '../../env.ts'
import getCacheBustedURL from '../testing/cache-busted.ts'

const { RUN_INT_TESTS } = env

describe.runIf(RUN_INT_TESTS)('Caching', () => {
  const mockCache = async (
    url: string,
    headers?: HeadersInit
  ) => {
    const res = await fetch(url, { headers })
    return res.headers.get('X-Cache-Status')
  }

  const expectCache = async (
    url: string,
    headers: HeadersInit,
    first: string,
    second: string
  ) => {
    expect(await mockCache(url, headers)).toBe(first)
    expect(await mockCache(url, headers)).toBe(second)
  }

  it('caches an anonymous GET request', async () => {
    const url = getCacheBustedURL()
    await expectCache(url, {}, 'MISS', 'HIT')
  })

  it('skips a request with Bearer authentication', async () => {
    const url = getCacheBustedURL()
    const headers = { Authorization: `Bearer ${crypto.randomUUID()}` }
    await expectCache(url, headers, 'BYPASS', 'BYPASS')
  })

  it('skips on error', async () => {
    const url = getCacheBustedURL('/nope')
    await expectCache(url, {}, 'MISS', 'MISS')
  })
})
