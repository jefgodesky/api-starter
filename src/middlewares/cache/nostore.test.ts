import { describe, it } from 'vitest'
import { Hono } from 'hono'
import expectHeader from '../../utils/testing/header.ts'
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
    expectHeader(res, 'Cache-Control', 'no-store')
  })

  it('keeps an existing Cache-Control', async () => {
    const res = await app.request('/stored')
    expectHeader(res, 'Cache-Control', 'public, max-age=30')
  })
})
