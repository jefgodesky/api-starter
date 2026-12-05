import { describe, beforeEach, it, expect } from 'vitest'
import { type API } from '../utils/routers/api.ts'
import { expectLinkHeaderDocs } from './headers/base.test.ts'
import createTestAPI from '../utils/testing/api.ts'
import versionPath from '../utils/strings/path.ts'

describe('addBaseMiddleware', () => {
  let api: API
  let path: string

  beforeEach(() => {
    const unversioned = '/test'
    const test = createTestAPI()
    api = test.api
    api.get(unversioned, c => c.json({}))
    path = versionPath(unversioned)
  })

  it('sets secure headers', async () => {
    const res = await api.request(path)
    expect(res.headers.has('access-control-allow-origin')).toBe(true)
    expect(res.headers.has('access-control-expose-headers')).toBe(true)
    expect(res.headers.has('strict-transport-security')).toBe(true)
    expect(res.headers.has('x-xss-protection')).toBe(true)
  })

  it('sets CORS headers', async () => {
    const res = await api.request(path)
    expect(res.headers.has('cross-origin-opener-policy')).toBe(true)
    expect(res.headers.has('cross-origin-resource-policy')).toBe(true)
  })

  it('sets caching headers', async () => {
    const res = await api.request(path)
    expect(res.headers.has('cache-control')).toBe(true)
    expect(res.headers.has('etag')).toBe(true)
  })

  it('sets the X-Request-Id header', async () => {
    const res = await api.request(path)
    expect(res.headers.has('x-request-id')).toBe(true)
  })

  it('links to docs', async () => {
    await expectLinkHeaderDocs(api, path)
  })
})
