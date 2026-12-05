import { describe, it, expect } from 'vitest'
import { Hono } from 'hono'
import { type APIEnv } from '../../types.ts'
import expectHeader from '../../utils/testing/header.ts'
import cacheControl from './control.ts'

const app = new Hono<APIEnv>()
app.get('/test', cacheControl({ maxAge: 30 }), c => c.text('test'))
app.get('/nope', cacheControl({ maxAge: 30 }), c => c.text('nope', 404))

describe('cacheControl', () => {
  it('adds headers to a cacheable request', async () => {
    const res = await app.request('/test')
    expectHeader(res, 'Cache-Control', 'public, max-age=30')
  })

  it('skips errors', async () => {
    const res = await app.request('/nope')
    expect(res.headers.has('Cache-Control')).toBe(false)
  })
})
