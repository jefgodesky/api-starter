import { describe, it, expect } from 'vitest'
import { StatusCodes } from 'http-status-codes'
import createTestAPI from '../../utils/testing/api.ts'
import t from '../../utils/strings/intl.ts'
import versionPath from '../../utils/version/path.ts'
import expectHeader from '../../utils/testing/header.ts'

describe('notFound', () => {
  it('handles 404', async () => {
    const { api } = createTestAPI()
    const path = versionPath('/nope')
    const data = { context: { req: { path } } }
    const res = await api.request(path)
    const { title, detail, instance } = await res.json()

    expect(res.status).toBe(StatusCodes.NOT_FOUND)
    expectHeader(res, 'Content-Type', 'application/problem+json')
    expect(title).toBe(t('errors.http.notFound.title', data).trim())
    expect(detail).toBe(t('errors.http.notFound.detail', data).trim())
    expect(instance).toBe(path)
  })
})
