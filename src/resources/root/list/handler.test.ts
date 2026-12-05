import { describe, beforeEach, it, expect } from 'vitest'
import { StatusCodes } from 'http-status-codes'
import { type RouterMeta } from '../../../types.ts'
import { type API } from '../../../utils/routers/api.ts'
import { expectLinkHeaderDocs } from '../../../middlewares/headers/base.test.ts'
import captureLogs from '../../../utils/testing/logs.ts'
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
    const { logger } = captureLogs()
    const doodads = createRouter('doodads', logger)
    const whatnots = createRouter('whatnots', logger)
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

    const link = res.headers.get('Link') ?? ''
    const links = link.split(',').map(link => link.trim())
    expect(links).toContain(`<${versionPath('doodads')}>`)
    expect(links).toContain(`<${versionPath('whatnots')}>`)
  })

  it('also links to the docs', async () => {
    await expectLinkHeaderDocs(api, path)
  })
})
