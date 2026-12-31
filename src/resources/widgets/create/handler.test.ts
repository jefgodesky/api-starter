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

    it.each([
      ['omitted', {}, /^generated-slug$/],
      ['null', { slug: null }, /^generated-slug$/],
      ['null and the title is unsluggable', { title: '???', slug: null }, /^[A-Za-z0-9]{10}$/]
    ])('generates a slug if it is %s', async (_desc, input, expected) => {
      const res = await api.request(path, {
        ...base,
        body: JSON.stringify({ title: 'Generated Slug', ...input })
      })

      const record = await res.json() as WidgetRecord
      id = record.id

      expect(res.status).toBe(StatusCodes.OK)
      expect(record.slug).toMatch(expected)
    })

    it.each([
      'title',
      'description'
    ])('returns 400 if %s contains a null character', async (field) => {
      const body = JSON.stringify({ ...basicInput, [field]: '\u0000' })
      const res = await api.request(path, { ...base, body })
      expect(res.status).toBe(StatusCodes.BAD_REQUEST)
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
      ['a title that’s too long', { title: 'a'.repeat(256) }],
      ['an empty string for description', { description: '' }],
      ['a title that’s only spaces', { title: '   ' }],
      ['a slug with invalid characters', { slug: 'Hello World/?#' }],
      ['a slug that’s a UUID', { slug: crypto.randomUUID() }]
    ] as Array<[string, Record<string, string>]>)('rejects %s', async (_desc, input) => {
      const body = JSON.stringify({ ...basicInput, ...input })
      const res = await api.request(path, { ...base, body })
      expect(res.status).toBe(StatusCodes.UNPROCESSABLE_ENTITY)
    })
  })
})
