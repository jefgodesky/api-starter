import { describe, beforeAll, beforeEach, afterEach, afterAll, it, expect, vi } from 'vitest'
import { type API } from '../../../utils/routers/api.ts'
import { StatusCodes } from 'http-status-codes'
import createTestAPI from '../../../utils/testing/api.ts'
import versionPath from '../../../utils/version/path.ts'
import generateSlug from '../../../utils/strings/slugs/gen.ts'
import WidgetRepository, { type WidgetRecord } from '../db/repository.ts'
import env from '../../../env.ts'
import db from '../../../db.ts'
import route from './route.ts'
import handler from './handler.ts'

const { RUN_INT_TESTS } = env

describe('PATCH /widgets/{id}', () => {
  let api: API

  beforeEach(() => {
    const test = createTestAPI()
    api = test.api
    api.openapi(route, handler)
  })

  describe('Against a mocked database', () => {
    const now = new Date()
    const id = crypto.randomUUID()
    const path = versionPath(`/${id}`)
    const description = 'This is an updated description.'

    const mockUpdate = () => vi.spyOn(WidgetRepository.prototype, 'update')
      .mockResolvedValue({ id, title: 'Test', slug: 'test', description, created: now, updated: now })
    let update: ReturnType<typeof mockUpdate>

    const patch = async (
      body: Record<string, unknown>
    ) => await api.request(path, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body)
    })

    beforeEach(() => {
      update = mockUpdate()
    })

    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('updates and returns the record', async () => {
      const res = await patch({ description })
      const body = await res.json()
      expect(res.status).toBe(StatusCodes.OK)
      expect(body.description).toBe(description)
      expect(update).toHaveBeenCalledWith(id, { description })
    })

    it('returns 404 if there is no such record', async () => {
      update.mockResolvedValue(null)
      const res = await patch({ description })
      expect(res.status).toBe(StatusCodes.NOT_FOUND)
    })

    it('won’t let you set ID, created, or updated', async () => {
      await patch({ description, id: crypto.randomUUID(), created: now, updated: now })
      expect(update).toHaveBeenCalledWith(id, { description })
    })

    it('returns 409 if the slug is already in use', async () => {
      update.mockRejectedValue(new Error('Failed query', { cause: { code: '23505' } }))
      const res = await patch({ slug: 'in-use' })
      expect(res.status).toBe(StatusCodes.CONFLICT)
    })

    it.each([
      ['an empty title', { title: '' }],
      ['a title that’s too long', { title: 'a'.repeat(256) }],
      ['an empty description', { description: '' }],
      ['a title that’s only spaces', { title: '   ' }],
      ['a slug with invalid characters', { slug: 'Hello World/?#' }],
      ['a slug that’s a UUID', { slug: crypto.randomUUID() }],
      ['a null slug', { slug: null }],
      ['an update with no fields', {}],
      ['an update with only server-managed fields', { id: crypto.randomUUID() }]
    ] as Array<[string, Record<string, string | null>]>)('rejects %s', async (_desc, input) => {
      const res = await patch(input)
      expect(res.status).toBe(StatusCodes.UNPROCESSABLE_ENTITY)
      expect(update).not.toHaveBeenCalled()
    })
  })

  describe.runIf(RUN_INT_TESTS)('Against a test database', () => {
    let repo: WidgetRepository
    let id: string = ''
    let path: string = ''

    beforeAll(async () => {
      repo = new WidgetRepository()
      const res = await repo.create({ title: 'Test', slug: generateSlug(), description: 'Test' })
      id = res.id
      path = versionPath(`/${id}`)
    })

    afterEach(async () => {
      if (id.length > 0) await repo.delete(id)
    })

    afterAll(async () => {
      await db.$client.end()
    })

    it('patches a record', async () => {
      const description = 'The description has been updated.'
      const res = await api.request(path, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ description })
      })

      const record = await res.json() as WidgetRecord
      expect(res.status).toBe(StatusCodes.OK)
      expect(record.description).toBe(description)
    })
  })
})
