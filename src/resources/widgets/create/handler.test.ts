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
    const basicInput = { title: 'Test', slug: 'test', description: 'New widget.' }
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
      const { title, slug, description } = basicInput
      const res = await api.request(path, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(basicInput)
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
        body: JSON.stringify({ ...basicInput, ...nope })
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
      const existing = await repo.create(basicInput)
      id = existing.id
      const res = await api.request(path, {
        ...base,
        body: JSON.stringify(basicInput)
      })
      expect(res.status).toBe(StatusCodes.CONFLICT)
    })

    it.each([
      ['an empty string for title', { title: '' }],
      ['a title that’s too long', { title: 'Well, Prince, so Genoa and Lucca are now just family estates of the Buonapartes. But I warn you, if you don’t tell me that this means war, if you still try to defend the infamies and horrors perpetrated by that Antichrist—I really believe he is Antichrist—I will have nothing more to do with you and you are no longer my friend, no longer my ‘faithful slave,’ as you call yourself! But how do you do? I see I have frightened you—sit down and tell me all the news.' }],
      ['an empty string for description', { description: '' }]
    ] as Array<[string, Record<string, string>]>)('rejects %s', async (_desc, input) => {
      const body = JSON.stringify({ ...basicInput, ...input })
      const res = await api.request(path, { ...base, body })
      expect(res.status).toBe(StatusCodes.UNPROCESSABLE_ENTITY)
    })
  })
})
