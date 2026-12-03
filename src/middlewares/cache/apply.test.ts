import { describe, it, expect } from 'vitest'
import { Hono } from 'hono'
import type { APIEnv } from '../../types.ts'
import cacheControl from './control.ts'
import applyCaching from './apply.ts'

const app = new Hono<APIEnv>()
applyCaching(app)
app.get('/test', cacheControl({ maxAge: 30 }), c => c.json({ ok: true }))

describe('applyCaching', () => {
  it('applies caching', async () => {
    const first = await app.request('/test')
    const etag = first.headers.get('ETag') ?? ''
    const second = await app.request('/test', { headers: { 'If-None-Match': etag } })
    expect(second.status).toBe(304)
    expect(second.headers.get('Cache-Control')).toBe('public, max-age=30')
  })
})
