import { describe, beforeEach, it } from 'vitest'
import { type API } from '../utils/routers/api.ts'
import expectHeader from '../utils/testing/header.ts'
import expectLinkHeaderDocs from '../utils/testing/link-docs.ts'
import createTestAPI from '../utils/testing/api.ts'
import versionPath from '../utils/version/path.ts'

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
    expectHeader(res, 'strict-transport-security')
    expectHeader(res, 'x-xss-protection')
    expectHeader(res, 'cross-origin-opener-policy')
    expectHeader(res, 'cross-origin-resource-policy')
  })

  it('sets CORS headers', async () => {
    const res = await api.request(path)
    expectHeader(res, 'access-control-allow-origin')
    expectHeader(res, 'access-control-expose-headers')
  })

  it('sets caching headers', async () => {
    const res = await api.request(path)
    expectHeader(res, 'cache-control')
    expectHeader(res, 'etag')
  })

  it('links to docs', async () => {
    await expectLinkHeaderDocs(api, path)
  })
})
