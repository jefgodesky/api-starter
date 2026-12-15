import { describe, beforeEach, it, expect } from 'vitest'
import { StatusCodes } from 'http-status-codes'
import { type RouterMeta } from '../../../types.ts'
import { type API } from '../../../utils/routers/api.ts'
import parseLink from '../../../utils/testing/link.ts'
import expectLinkHeaderDocs from '../../../utils/testing/link-docs.ts'
import createTestAPI from '../../../utils/testing/api.ts'
import createRouter from '../../../utils/routers/router.ts'
import versionPath from '../../../utils/version/path.ts'
import route from './route.ts'
import createRootListHandler from './handler.ts'

describe('GET /', () => {
  let api: API
  let routers: RouterMeta[]
  let path: string

  beforeEach(() => {
    const doodads = createRouter('doodads')
    const whatnots = createRouter('whatnots')
    routers = [doodads, whatnots]

    const test = createTestAPI()
    api = test.api
    api.openapi(route, createRootListHandler(routers))
    path = versionPath('/')
  })

  it('returns a directory of endpoints', async () => {
    const res = await api.request(path)
    expect(res.status).toBe(StatusCodes.OK)

    const { doodads, whatnots } = await res.json()
    expect(doodads).toBe(versionPath('doodads'))
    expect(whatnots).toBe(versionPath('whatnots'))
  })

  it('returns a Link header pointing to endpoints', async () => {
    const res = await api.request(path)
    expect(res.status).toBe(StatusCodes.OK)

    const links = parseLink(res.headers.get('Link') ?? '')
    const urls = links.map(({ url }) => url)
    expect(urls).toContain(versionPath('doodads'))
    expect(urls).toContain(versionPath('whatnots'))
  })

  it('also links to the docs', async () => {
    await expectLinkHeaderDocs(api, path)
  })
})
