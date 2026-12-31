import { describe, it, expect } from 'vitest'
import { OpenAPIHono, createRoute } from '@hono/zod-openapi'
import { registerPaginationParams } from './pagination.ts'
import getOpenAPI from '../openapi.ts'
import createListQuerySchema from './list.ts'

describe('createListQuerySchema', () => {
  const getParameters = () => {
    const api = new OpenAPIHono()
    registerPaginationParams(api)
    api.openapi(createRoute({
      method: 'get',
      path: '/',
      request: { query: createListQuerySchema(['name']) },
      responses: { 200: { description: 'OK' } }
    }), c => c.body(null, 200))
    return getOpenAPI(api).paths?.['/']?.get?.parameters
  }

  it('registers pagination parameters', () => {
    const params = getParameters()
    expect(params).toContainEqual({ $ref: '#/components/parameters/PageOffset' })
    expect(params).toContainEqual({ $ref: '#/components/parameters/PageSize' })
  })

  it('registers sort as a comma-separated list of sortable fields', () => {
    expect(getParameters()).toContainEqual(expect.objectContaining({
      name: 'sort',
      in: 'query',
      style: 'form',
      explode: false,
      schema: { type: 'array', items: { type: 'string', enum: ['name', '-name'] } }
    }))
  })
})
