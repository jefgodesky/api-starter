import { describe, it, expect } from 'vitest'
import { isUUID } from '@revolutionarygamesco/common'
import env from '../../env.ts'
import makeIntegrationRequest from '../testing/req.ts'
import getRequestId from './request-id.ts'

const { RUN_INT_TESTS } = env

const request = (
  headers?: HeadersInit
): Request => new Request('http://localhost/v1', { headers })

describe('getRequestId', () => {
  it('uses the request ID it’s given', () => {
    const id = crypto.randomUUID()
    expect(getRequestId(request({ 'X-Request-Id': id }))).toBe(id)
  })

  it('generates a UUID if there isn’t one', () => {
    expect(isUUID(getRequestId(request()))).toBe(true)
    expect(isUUID(getRequestId(request({ 'X-Request-Id': '' })))).toBe(true)
  })
})

describe.runIf(RUN_INT_TESTS)('X-Request-Id', () => {
  it('adds a request ID', async () => {
    const res = await makeIntegrationRequest('/v1')
    console.log(res.headers.get('X-Request-Id'))
    expect(isUUID(res.headers.get('X-Request-Id'))).toBe(true)
  })

  it('replaces a client-provided ID', async () => {
    const id = crypto.randomUUID()
    const res = await makeIntegrationRequest('/v1', { 'X-Request-Id': id })
    expect(res.headers.get('X-Request-Id')).not.toEqual(id)
  })

  it('provides a new ID for cached content', async () => {
    const path = `/v1?request-id-test=${crypto.randomUUID()}`
    const a = await makeIntegrationRequest(path)
    const b = await makeIntegrationRequest(path)
    expect(b.headers.get('X-Cache-Status')).toBe('HIT')
    expect(a.headers.get('X-Request-Id')).not.toEqual(b.headers.get('X-Request-Id'))
  })

  it('provides an ID for an nginx error', async () => {
    const res = await makeIntegrationRequest('/nope')
    expect(isUUID(res.headers.get('X-Request-Id'))).toBe(true)
  })
})
