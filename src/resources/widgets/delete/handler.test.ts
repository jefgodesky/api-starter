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

describe('DELETE /widgets/{id}', () => {
  let api: API

  beforeEach(() => {
    const test = createTestAPI()
    api = test.api
    api.openapi(route, handler)
  })

  describe('Against a mocked database', () => {
    const id = crypto.randomUUID()
    const path = versionPath(`/${id}`)

    const mockDelete = () => vi.spyOn(WidgetRepository.prototype, 'delete')
      .mockResolvedValue(true)
    let destroy: ReturnType<typeof mockDelete>

    const remove = async () => await api.request(path, {
      method: 'DELETE',
      headers: { 'content-type': 'application/json' }
    })

    beforeEach(() => {
      destroy = mockDelete()
    })

    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('deletes the record', async () => {
      const res = await remove()
      expect(res.status).toBe(StatusCodes.NO_CONTENT)
      expect(destroy).toHaveBeenCalledWith(id)
    })

    it('returns 404 if there is no such record', async () => {
      destroy.mockResolvedValue(false)
      const res = await remove()
      expect(res.status).toBe(StatusCodes.NOT_FOUND)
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

    it('deletes a record', async () => {
      const res = await api.request(path, {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' }
      })

      const check = await repo.get(id)

      expect(res.status).toBe(StatusCodes.NO_CONTENT)
      expect(check).toBeNull()
    })
  })
})
