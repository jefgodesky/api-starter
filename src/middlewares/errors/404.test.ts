import { describe, it, expect } from 'vitest'
import { StatusCodes } from 'http-status-codes'
import createTestAPI from '../../utils/testing/api.ts'
import versionPath from '../../utils/version/path.ts'
import expectHeader from '../../utils/testing/header.ts'

describe('notFound', () => {
  it('handles 404', async () => {
    const { api } = createTestAPI()
    const path = versionPath('/nope')
    const res = await api.request(path)
    const { title, detail, instance } = await res.json()

    expect(res.status).toBe(StatusCodes.NOT_FOUND)
    expectHeader(res, 'Content-Type', 'application/problem+json')
    expect(title).toBe('Resource Not Found')
    expect(detail).toBe(`The requested resource at ${path} could not be found.`)
    expect(instance).toBe(path)
  })
})
