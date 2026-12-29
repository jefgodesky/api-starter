import { describe, beforeAll, beforeEach, afterEach, afterAll, it, expect } from 'vitest'
import { type API } from '../../../utils/routers/api.ts'
import { StatusCodes } from 'http-status-codes'
import createTestAPI from '../../../utils/testing/api.ts'
import versionPath from '../../../utils/version/path.ts'
import WidgetRepository, { type WidgetRecord } from '../db/repository.ts'
import env from '../../../env.ts'
import db from '../../../db.ts'
import route from './route.ts'
import handler from './handler.ts'

const { RUN_INT_TESTS } = env

describe('POST /widgets', () => {
  let api: API
  const path = versionPath('/')

  beforeEach(() => {
    const test = createTestAPI()
    api = test.api
    api.openapi(route, handler)
  })

  describe.runIf(RUN_INT_TESTS)('Against a test database', () => {
    let repo: WidgetRepository
    let id: string = ''
    const base = {
      method: 'POST',
      headers: { 'content-type': 'application/json' }
    }

    beforeAll(() => {
      repo = new WidgetRepository()
    })

    afterEach(async () => {
      if (id.length > 0) await repo.delete(id)
    })

    afterAll(async () => {
      await db.$client.end()
    })

    it('creates a record', async () => {
      const title = 'Test'
      const slug = 'test-slug'
      const description = 'Test description'
      const res = await api.request(path, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ title, slug, description })
      })

      const record = await res.json() as WidgetRecord
      id = record.id

      expect(res.status).toBe(StatusCodes.OK)
      expect(typeof record.id).toBe('string')
      expect(record.title).toBe(title)
      expect(record.slug).toBe(slug)
      expect(record.description).toBe(description)
    })

    it('won’t let you set ID, created, or updated', async () => {
      const nope = {
        id: crypto.randomUUID(),
        created: '2000-01-01T00:00:00.000Z',
        updated: '2000-01-01T00:00:00.000Z'
      }

      const res = await api.request(path, {
        ...base,
        body: JSON.stringify({ name: 'Test', ...nope })
      })

      const record = await res.json() as WidgetRecord
      id = record.id
      const { created, updated } = record

      expect(res.status).toBe(StatusCodes.OK)
      expect(id).not.toBe(nope.id)
      expect(created).not.toBe(nope.created)
      expect(updated).not.toBe(nope.updated)
    })

    it('returns 409 if you try to submit a duplicate slug', async () => {
      const existing = await repo.create({ title: 'Existing', slug: 'test', description: 'Existing widget' })
      id = existing.id
      const res = await api.request(path, {
        ...base,
        body: JSON.stringify({ title: 'Test', slug: 'test', description: 'New widget.' })
      })
      expect(res.status).toBe(StatusCodes.CONFLICT)
    })

    it('rejects an empty string for title', async () => {
      const res = await api.request(path, {
        ...base,
        body: JSON.stringify({ title: '', slug: 'test', description: 'New widget.' })
      })
      expect(res.status).toBe(StatusCodes.UNPROCESSABLE_ENTITY)
    })

    it('rejects an empty string for description', async () => {
      const res = await api.request(path, {
        ...base,
        body: JSON.stringify({ title: 'Test', slug: 'test', description: '' })
      })
      expect(res.status).toBe(StatusCodes.UNPROCESSABLE_ENTITY)
    })
  })
})
