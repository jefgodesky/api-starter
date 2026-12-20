import { describe, beforeAll, beforeEach, afterEach, afterAll, it, expect, vi } from 'vitest'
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

describe('GET /widgets', () => {
  let api: API
  const path = versionPath('/')

  beforeEach(() => {
    const test = createTestAPI()
    api = test.api
    api.openapi(route, handler)
  })

  describe('Against a mocked database', () => {
    const now = new Date()
    let list: ReturnType<typeof vi.spyOn>
    const records = [
      { id: crypto.randomUUID(), name: 'A', description: 'A', permissions: '64', created: now, updated: now },
      { id: crypto.randomUUID(), name: 'B', description: null, permissions: '64', created: now, updated: now }
    ]

    beforeEach(() => {
      list = vi.spyOn(WidgetRepository.prototype, 'list')
        .mockResolvedValue({ records, total: records.length })
    })

    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('is sorted and paginated', async () => {
      await api.request(`${path}?sort=name&i=20&n=5`)
      expect(list).toHaveBeenCalledWith({ limit: 5, offset: 20, sort: [{ key: 'name', dir: 'asc' }] })
    })

    it('returns the records', async () => {
      const res = await api.request(path)
      expect(res.status).toBe(StatusCodes.OK)
      expect(await res.json()).toEqual(JSON.parse(JSON.stringify({ records, total: records.length })))
    })
  })

  describe.runIf(RUN_INT_TESTS)('integration tests (test database)', () => {
    let repo: WidgetRepository
    let id: string

    beforeAll(() => {
      repo = new WidgetRepository()
    })

    beforeEach(async () => {
      const record = await repo.create({ name: `Test Record ${crypto.randomUUID()}`, description: 'Test' })
      id = record.id
    })

    afterEach(async () => {
      await repo.delete(id)
    })

    afterAll(async () => {
      await db.$client.end()
    })

    it('returns records', async () => {
      const res = await api.request(path)
      expect(res.status).toBe(StatusCodes.OK)

      const { total, records } = await res.json() as { total: number, records: WidgetRecord[] }
      const matching = records.filter(r => r.id === id)
      expect(total).toBe(1)
      expect(matching).toHaveLength(1)
    })
  })
})
