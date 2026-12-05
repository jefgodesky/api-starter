import { describe, beforeEach, it, expect } from 'vitest'
import { StatusCodes } from 'http-status-codes'
import { type RouterMeta } from '../../types.ts'
import createRouter from './router.ts'

describe('createRouter', () => {
  let meta: RouterMeta

  beforeEach(() => {
    meta = createRouter('test')
    meta.router.get('/', c => { return c.text('/') })
    meta.router.get('/ping', c => { return c.text('ping') })
  })

  it('includes the resource string', () => {
    expect(meta.resource).toBe('test')
  })

  it('includes the path', () => {
    expect(meta.path).toBe('/test')
  })

  it('ignores trailing slashes', async () => {
    const a = await meta.router.request('/test/ping')
    const b = await meta.router.request('/test/ping/')
    expect(a.status).toBe(StatusCodes.OK)
    expect(b.status).toBe(StatusCodes.OK)
    expect(await a.text()).toBe(await b.text())
  })
})
