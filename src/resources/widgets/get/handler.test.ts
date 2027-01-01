import { describe, beforeAll, beforeEach, afterEach, afterAll, it, expect, vi } from 'vitest'
import { type API } from '../../../utils/routers/api.ts'
import { StatusCodes } from 'http-status-codes'
import createTestAPI from '../../../utils/testing/api.ts'
import versionPath from '../../../utils/version/path.ts'
import generateSlug from '../../../utils/strings/slugs/gen.ts'
import WidgetRepository from '../db/repository.ts'
import env from '../../../env.ts'
import db from '../../../db.ts'
import route from './route.ts'
import handler from './handler.ts'

const { RUN_INT_TESTS } = env

describe('GET /widgets/{id}', () => {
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
    const record = {
      id,
      title: 'A',
      slug: 'a',
      description: 'A',
      created: now,
      updated: now
    }

    beforeEach(() => {
      vi.spyOn(WidgetRepository.prototype, 'get')
        .mockResolvedValue(record)
    })

    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('returns the record', async () => {
      const res = await api.request(path)
      expect(res.status).toBe(StatusCodes.OK)
      expect(await res.json()).toEqual(JSON.parse(JSON.stringify(record)))
    })
  })

  describe.runIf(RUN_INT_TESTS)('Against a test database', () => {
    let repo: WidgetRepository
    let id: string
    let path: string
    let expected: string = 'failed to load record'

    beforeAll(() => {
      repo = new WidgetRepository()
    })

    beforeEach(async () => {
      const record = await repo.create({ title: 'Test', slug: generateSlug(), description: 'Test' })
      id = record.id
      path = versionPath(`/${id}`)
      expected = JSON.parse(JSON.stringify(record))
    })

    afterEach(async () => {
      await repo.delete(id)
    })

    afterAll(async () => {
      await db.$client.end()
    })

    it('returns one record', async () => {
      const res = await api.request(path)
      expect(res.status).toBe(StatusCodes.OK)
      expect(await res.json()).toEqual(expected)
    })

    it('returns 400 if ref contains a null character', async () => {
      const res = await api.request(versionPath('/%00'))
      expect(res.status).toBe(StatusCodes.BAD_REQUEST)
    })
  })
})
