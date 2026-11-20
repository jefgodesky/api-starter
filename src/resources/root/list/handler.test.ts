import { describe, beforeEach, it, expect } from 'vitest'
import { StatusCodes } from 'http-status-codes'
import { type Router, type RouterMeta } from '../../../types.ts'
import createAPI from '../../../utils/routers/api.ts'
import createRouter from '../../../utils/routers/router.ts'
import captureLogs from '../../../utils/testing/logs.ts'
import route from './route.ts'
import createRootListHandler from './handler.ts'
import versionPath from '../../../utils/strings/path.ts'

describe('GET /', () => {
  let api: Router
  let routers: RouterMeta[]

  beforeEach(() => {
    const { logger } = captureLogs()
    const doodads = createRouter('doodads', logger)
    const whatnots = createRouter('whatnots', logger)
    routers = [doodads, whatnots]
    api = createAPI(logger, { autoLogging: false })
    api.openapi(route, createRootListHandler(routers))
  })

  it('returns a directory of endpoints', async () => {
    const res = await api.request(versionPath('/'))
    expect(res.status).toBe(StatusCodes.OK)

    const { doodads, whatnots } = await res.json()
    expect(doodads).toBe(versionPath('doodads'))
    expect(whatnots).toBe(versionPath('whatnots'))
  })

  it('returns a Link header pointing to endpoints', async () => {
    const res = await api.request(versionPath('/'))
    expect(res.status).toBe(StatusCodes.OK)

    const link = res.headers.get('Link') ?? ''
    const links = link.split(',').map(link => link.trim())
    expect(links).toContain(`<${versionPath('doodads')}>`)
    expect(links).toContain(`<${versionPath('whatnots')}>`)
  })
})
