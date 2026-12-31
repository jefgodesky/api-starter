import { describe, it, expect } from 'vitest'
import { OpenAPIHono } from '@hono/zod-openapi'
import env from '../../../env.ts'
import getOpenAPI from '../openapi.ts'
import PaginationQuerySchema, { registerPaginationParams } from './pagination.ts'

describe('PaginationQuerySchema', () => {
  it('defaults page size to specified value', () => {
    expect(PaginationQuerySchema.parse({})).toEqual({ i: 0, n: env.DEFAULT_PAGE_SIZE })
  })

  it('parses numbers', () => {
    expect(PaginationQuerySchema.parse({ i: '20', n: '5' })).toEqual({ i: 20, n: 5 })
  })

  it('won’t allow page size to exceed maximum', () => {
    const n = (env.MAX_PAGE_SIZE + 1).toString()
    expect(PaginationQuerySchema.parse({ n }).n).toBe(env.MAX_PAGE_SIZE)
  })

  it.each([
    ['a negative offset', { i: '-1' }],
    ['a non-integer offset', { i: '1.5' }],
    ['a non-numeric offset', { i: 'abc' }],
    ['a page size of zero', { n: '0' }],
    ['a non-numeric page size', { n: 'abc' }]
  ])('rejects %s', (_, query) => {
    expect(PaginationQuerySchema.safeParse(query).success).toBe(false)
  })
})

describe('registerPaginationParams', () => {
  it('registers i and n', () => {
    const api = new OpenAPIHono()
    registerPaginationParams(api)
    const { components } = getOpenAPI(api)
    expect(components?.parameters?.PageOffset).toMatchObject({ name: 'i', in: 'query' })
    expect(components?.parameters?.PageSize).toMatchObject({ name: 'n', in: 'query' })
  })
})
