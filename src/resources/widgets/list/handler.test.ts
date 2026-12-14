import { describe, beforeEach, afterEach, afterAll, it, expect, vi } from 'vitest'
import { type API } from '../../../utils/routers/api.ts'
import { StatusCodes } from 'http-status-codes'
import { eq } from 'drizzle-orm'
import createTestAPI from '../../../utils/testing/api.ts'
import versionPath from '../../../utils/version/path.ts'
import env from '../../../env.ts'
import db from '../../../db.ts'
import table from '../db.ts'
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

  describe('unit tests (mocked database)', () => {
    const now = new Date()
    let from: ReturnType<typeof vi.fn>
    const records = [
      { id: crypto.randomUUID(), name: 'A', description: 'A', created: now, updated: now },
      { id: crypto.randomUUID(), name: 'B', description: null, created: now, updated: now }
    ]

    beforeEach(() => {
      from = vi.fn().mockResolvedValue(records)
      vi.spyOn(db, 'select').mockReturnValue({ from } as unknown as ReturnType<typeof db.select>)
    })

    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('selects from the table', async () => {
      await api.request(path)
      expect(db.select).toHaveBeenCalledOnce()
      expect(from).toHaveBeenCalledWith(table)
    })

    it('returns an empty array if there are no records', async () => {
      from.mockResolvedValue([])
      const res = await api.request(path)
      expect(res.status).toBe(StatusCodes.OK)
      expect(await res.json()).toEqual([])
    })

    it('returns records found', async () => {
      const res = await api.request(path)
      expect(res.status).toBe(StatusCodes.OK)
      expect(await res.json()).toEqual(JSON.parse(JSON.stringify(records)))
    })
  })

  describe.runIf(RUN_INT_TESTS)('integration tests (test database)', () => {
    let id: string

    beforeEach(async () => {
      const [record] = await db.insert(table)
        .values({ name: `Test Record ${crypto.randomUUID()}`, description: 'Test' })
        .returning()
      id = record.id
    })

    afterEach(async () => {
      await db.delete(table).where(eq(table.id, id))
    })

    afterAll(async () => {
      await db.$client.end()
    })

    it('returns records', async () => {
      const res = await api.request(path)
      expect(res.status).toBe(StatusCodes.OK)

      const actual = await res.json() as Array<{ id: string, name: string, description: string | null }>
      const matching = actual.filter(r => r.id === id)
      expect(matching).toHaveLength(1)
    })
  })
})
