import { describe, beforeEach, it, expect } from 'vitest'
import { StatusCodes } from 'http-status-codes'
import captureLogs, { type LogCapture } from '../testing/logs.js'
import versionPath from '../version/path.ts'
import createAPI, { type API } from './api.js'

describe('createAPI', () => {
  let api: API
  let logs: LogCapture

  beforeEach(() => {
    logs = captureLogs()
    api = createAPI(logs.logger)
    api.get('/', c => { return c.text('/') })
    api.get('/ping', c => { return c.text('/ping') })
    api.get('/error', _ => { throw new Error('oh no') })
  })

  it('logs to the provided logger', async () => {
    await api.request(versionPath('/'))
    const urls = logs.records.map(r => r.data?.metadata.req.url)
    expect(urls).toContain(versionPath('/'))
  })

  it('keeps different instances’ logs separate', async () => {
    const otherLog = captureLogs()
    createAPI(otherLog.logger)
    await api.request(versionPath('/'))
    expect(otherLog.records).toHaveLength(0)
  })

  it('returns 404 when a route can’t be found', async () => {
    const { status } = await api.request(versionPath('/nope'))
    expect(status).toBe(StatusCodes.NOT_FOUND)
  })

  it('returns 500 on an internal server error', async () => {
    const { status } = await api.request(versionPath('/error'))
    expect(status).toBe(StatusCodes.INTERNAL_SERVER_ERROR)
  })

  it('ignores trailing slashes', async () => {
    const a = await api.request(versionPath('/ping'))
    const b = await api.request(versionPath('/ping/'))
    expect(a.status).toBe(StatusCodes.OK)
    expect(b.status).toBe(StatusCodes.OK)
    expect(await a.text()).toBe(await b.text())
  })

  it('logs each request once', async () => {
    await api.request(versionPath('/ping'))
    const messages = logs.records.map(r => r.messages.join(' '))
    expect(messages.filter(m => m === 'incoming request')).toHaveLength(1)
    expect(messages.filter(m => m === 'request completed')).toHaveLength(1)
  })

  it('uses the X-Request-Id header in the logs', async () => {
    const id = crypto.randomUUID()
    await api.request(versionPath('/ping'), { headers: { 'X-Request-Id': id } })

    const ids = logs.records.map(r => r.context?.requestId)
    expect(new Set(ids)).toEqual(new Set([id]))
  })
})
