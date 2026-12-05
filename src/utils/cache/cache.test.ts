import { describe, it, expect } from 'vitest'
import env from '../../env.ts'

const { RUN_INT_TESTS } = env

describe.runIf(RUN_INT_TESTS)('Caching', () => {
  const getURL = (): string => {
    return `http://nginx/v1?test=${crypto.randomUUID()}`
  }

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
    await expectCache(getURL(), {}, 'MISS', 'HIT')
  })

  it('skips a request with Bearer authentication', async () => {
    const headers = { Authorization: `Bearer ${crypto.randomUUID()}` }
    await expectCache(getURL(), headers, 'BYPASS', 'BYPASS')
  })

  it('skips on error', async () => {
    await expectCache('http://nginx/v1/nope', {}, 'MISS', 'MISS')
  })
})
