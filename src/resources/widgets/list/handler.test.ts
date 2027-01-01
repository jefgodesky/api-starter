import { describe, beforeAll, beforeEach, afterEach, afterAll, it, expect, vi } from 'vitest'
import { type API } from '../../../utils/routers/api.ts'
import { StatusCodes } from 'http-status-codes'
import { ValidationErrorSchema } from '../../../utils/errors/schemas.ts'
import createTestAPI from '../../../utils/testing/api.ts'
import versionPath from '../../../utils/version/path.ts'
import WidgetRepository, { type WidgetRecord } from '../db/repository.ts'
import parseLink from '../../../utils/testing/link.ts'
import generateSlug from '../../../utils/strings/slugs/gen.ts'
import t from '../../../utils/strings/intl.ts'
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
      { id: crypto.randomUUID(), title: 'A', slug: 'a', description: 'A', created: now, updated: now },
      { id: crypto.randomUUID(), title: 'B', slug: 'b', description: null, created: now, updated: now }
    ]

    beforeEach(() => {
      list = vi.spyOn(WidgetRepository.prototype, 'list')
        .mockResolvedValue({ records, total: records.length })
    })

    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('is sorted and paginated', async () => {
      const res = await api.request(`${path}?sort=title&i=20&n=5`)
      const links = parseLink(res.headers.get('Link') ?? '').map(l => l.rel)
      expect(list).toHaveBeenCalledWith({ limit: 5, offset: 20, sort: [{ key: 'title', dir: 'asc' }] })
      expect(links).toEqual(['service-doc', 'service-desc', 'first', 'last', 'prev'])
    })

    it('throws an error when given an invalid sort parameter', async () => {
      const res = await api.request(`${path}?sort=nope`)
      const body = await res.json()
      expect(res.status).toBe(StatusCodes.UNPROCESSABLE_ENTITY)
      expect(ValidationErrorSchema.safeParse(body).success).toBe(true)
      expect(body.title).toBe(t('errors.http.validation.title'))
      expect(body.issues).toEqual([
        expect.objectContaining({ target: 'query', pointer: '/sort', code: 'invalid_format' })
      ])
      expect(list).not.toHaveBeenCalled()
    })

    it('returns the records', async () => {
      const res = await api.request(path)
      expect(res.status).toBe(StatusCodes.OK)
      expect(await res.json()).toEqual(JSON.parse(JSON.stringify({ records, total: records.length })))
    })
  })

  describe.runIf(RUN_INT_TESTS)('Against a test database', () => {
    let repo: WidgetRepository
    let id: string

    beforeAll(() => {
      repo = new WidgetRepository()
    })

    beforeEach(async () => {
      const record = await repo.create({ title: 'Test', slug: generateSlug(), description: 'Test' })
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
      expect(total).toBeGreaterThanOrEqual(1)
      expect(matching).toHaveLength(1)
    })
  })
})
