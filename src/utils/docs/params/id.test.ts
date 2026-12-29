import { describe, it, expect } from 'vitest'
import { OpenAPIHono, createRoute } from '@hono/zod-openapi'
import { registerPaginationParams } from './pagination.ts'
import createIdPathSchema from './id.ts'

describe('createIdPathSchema', () => {
  const getParameters = () => {
    const id = crypto.randomUUID()
    const path = `/${id}`
    const api = new OpenAPIHono()
    registerPaginationParams(api)
    api.openapi(createRoute({
      method: 'get',
      path,
      request: { params: createIdPathSchema() },
      responses: { 200: { description: 'OK' } }
    }), c => c.body(null, 200))
    const doc = api.getOpenAPIDocument({ openapi: '3.0.0', info: { title: 'Test', version: '1' } })
    return doc.paths[path]?.get?.parameters
  }

  it('registers an ID path parameter', () => {
    const params = getParameters()
    const obj = Array.isArray(params) ? params[0] as any : {}
    expect(obj.name).toBe('id')
    expect(obj.in).toBe('path')
    expect(obj.required).toBe(true)
  })
})
