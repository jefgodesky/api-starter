import { describe, it, expect } from 'vitest'
import { Hono } from 'hono'
import noStore from './nostore.ts'

describe('noStore', () => {
  const app = new Hono()
  app.use(noStore)
  app.get('/no-store', c => c.text('nada'))
  app.get('/stored', c => {
    c.header('Cache-Control', 'public, max-age=30')
    return c.text('stored')
  })

  it('sends no-store when a response isn’t cached', async () => {
    const res = await app.request('/no-store')
    expect(res.headers.get('Cache-Control')).toBe('no-store')
  })

  it('keeps an existing Cache-Control', async () => {
    const res = await app.request('/stored')
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=30')
  })
})
