import { describe, it, expect } from 'vitest'
import { OpenAPIHono, createRoute } from '@hono/zod-openapi'
import { registerPaginationParams } from './pagination.ts'
import createRefPathSchema from './ref.ts'

describe('createRefPathSchema', () => {
  const getParameters = () => {
    const ref = crypto.randomUUID()
    const path = `/${ref}`
    const api = new OpenAPIHono()
    registerPaginationParams(api)
    api.openapi(createRoute({
      method: 'get',
      path,
      request: { params: createRefPathSchema() },
      responses: { 200: { description: 'OK' } }
    }), c => c.body(null, 200))
    const doc = api.getOpenAPIDocument({ openapi: '3.0.0', info: { title: 'Test', version: '1' } })
    return doc.paths[path]?.get?.parameters
  }

  it('registers a ref path parameter', () => {
    const params = getParameters()
    const obj = Array.isArray(params) ? params[0] as any : {}
    expect(obj.schema.anyOf).toHaveLength(2)
    expect(obj.name).toBe('ref')
    expect(obj.in).toBe('path')
    expect(obj.required).toBe(true)
  })
})
