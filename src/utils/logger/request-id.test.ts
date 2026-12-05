import { describe, it, expect } from 'vitest'
import { isUUID } from '@revolutionarygamesco/common'
import env from '../../env.ts'
import getCacheBustedURL from '../testing/cache-busted.ts'
import getRequestId from './request-id.ts'

const { RUN_INT_TESTS } = env

const request = (
  url: string,
  headers?: HeadersInit
): Request => new Request(url, { headers })

describe('getRequestId', () => {
  it('uses the request ID it’s given', () => {
    const id = crypto.randomUUID()
    expect(getRequestId(request('http://localhost/v1', { 'X-Request-Id': id }))).toBe(id)
  })

  it('generates a UUID if there isn’t one', () => {
    expect(isUUID(getRequestId(request('http://localhost/v1')))).toBe(true)
    expect(isUUID(getRequestId(request('http://localhost/v1', { 'X-Request-Id': '' })))).toBe(true)
  })
})

describe.runIf(RUN_INT_TESTS)('X-Request-Id', () => {
  it('adds a request ID', async () => {
    const res = await fetch(getCacheBustedURL())
    expect(isUUID(res.headers.get('X-Request-Id'))).toBe(true)
  })

  it('replaces a client-provided ID', async () => {
    const id = crypto.randomUUID()
    const res = await fetch(
      getCacheBustedURL(),
      { headers: { 'X-Request-Id': id } }
    )
    expect(res.headers.get('X-Request-Id')).not.toEqual(id)
  })

  it('provides a new ID for cached content', async () => {
    const url = getCacheBustedURL()
    const a = await fetch(url)
    const b = await fetch(url)
    expect(b.headers.get('X-Cache-Status')).toBe('HIT')
    expect(a.headers.get('X-Request-Id')).not.toEqual(b.headers.get('X-Request-Id'))
  })

  it('provides an ID for an nginx error', async () => {
    const res = await fetch('http://nginx/nope')
    expect(isUUID(res.headers.get('X-Request-Id'))).toBe(true)
  })
})
