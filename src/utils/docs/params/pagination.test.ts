import { describe, it, expect } from 'vitest'
import { OpenAPIHono } from '@hono/zod-openapi'
import PaginationQuerySchema, { registerPaginationParams } from './pagination.ts'

describe('PaginationQuerySchema', () => {
  it('accepts an empty query', () => {
    expect(PaginationQuerySchema.parse({})).toEqual({})
  })

  it('parses numeric strings', () => {
    expect(PaginationQuerySchema.parse({ i: '20', n: '5' })).toEqual({ i: 20, n: 5 })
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
    const { components } = api.getOpenAPIDocument({ openapi: '3.0.0', info: { title: 'Test', version: '1' } })
    expect(components?.parameters?.PageOffset).toMatchObject({ name: 'i', in: 'query' })
    expect(components?.parameters?.PageSize).toMatchObject({ name: 'n', in: 'query' })
  })
})
