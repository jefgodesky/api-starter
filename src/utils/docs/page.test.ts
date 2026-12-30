import { describe, it, expect } from 'vitest'
import { z } from '@hono/zod-openapi'
import createPageSchema from './page.ts'

describe('createPageSchema', () => {
  const schema = createPageSchema(z.object({ name: z.string() }))

  it('accepts a page of records', () => {
    const page = { records: [{ name: 'A' }, { name: 'B' }], total: 12 }
    expect(schema.parse(page)).toEqual(page)
  })

  it('accepts an empty page', () => {
    expect(schema.safeParse({ records: [], total: 0 }).success).toBe(true)
  })

  it.each([
    ['records that don’t match the record schema', { records: [{ name: 1 }], total: 1 }],
    ['a missing total', { records: [] }],
    ['a negative total', { records: [], total: -1 }],
    ['a fractional total', { records: [], total: 1.5 }],
    ['an array', [{ name: 'A' }]]
  ] as Array<[string, unknown]>)('rejects %s', (_desc, input) => {
    expect(schema.safeParse(input).success).toBe(false)
  })
})
