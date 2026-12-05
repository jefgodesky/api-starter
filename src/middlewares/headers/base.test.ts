import { describe, beforeEach, it } from 'vitest'
import { type API } from '../../utils/routers/api.ts'
import createTestAPI from '../../utils/testing/api.ts'
import expectLinkHeaderDocs from '../../utils/testing/link-docs.ts'
import versionPath from '../../utils/version/path.ts'

describe('setBaseHeaders', () => {
  let api: API
  let path: string

  beforeEach(() => {
    const unversioned = '/test'
    const test = createTestAPI()
    api = test.api
    api.get(unversioned, c => c.json({}))
    path = versionPath(unversioned)
  })

  it('links to docs', async () => {
    await expectLinkHeaderDocs(api, path)
  })
})
