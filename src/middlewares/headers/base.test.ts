import { describe, beforeEach, it, expect } from 'vitest'
import { type API } from '../../utils/routers/api.ts'
import createTestAPI from '../../utils/testing/api.ts'
import getRoot from '../../utils/strings/root.ts'
import versionPath from '../../utils/strings/path.ts'
import setBaseHeaders from './base.ts'

describe('setBaseHeaders', () => {
  let api: API
  let path: string

  beforeEach(() => {
    const unversioned = '/test'
    const test = createTestAPI()
    api = test.api

    api.use(setBaseHeaders)
    api.get(unversioned, c => c.json({}))

    path = versionPath(unversioned)
  })

  it('links to docs', async () => {
    const res = await api.request(path)
    const link = res.headers.get('Link') ?? ''
    const links = link.split(',').map(l => l.trim())

    expect(links).toContain(`<${getRoot()}/docs>; rel="service-doc"`)
    expect(links).toContain(`<${getRoot()}/openapi.json>; rel="service-desc"; type="application/vnd.oai.openapi+json"`)
  })
})
