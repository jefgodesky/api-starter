import { describe, it, expect } from 'vitest'
import { pgTable, text } from 'drizzle-orm/pg-core'
import baseFields from '../repositories/base/fields.ts'
import field from './field.ts'
import cols from './cols.ts'
import toSchemas from './schemas.ts'

const fields = {
  ...baseFields,
  name: field({
    column: text().notNull(),
    output: schema => schema.min(1)
  }),
  code: field({
    column: text().notNull(),
    output: schema => schema,
    input: schema => schema.toUpperCase(),
    create: schema => schema.toLowerCase()
  }),
  origin: field({
    column: text().notNull(),
    output: schema => schema,
    input: false,
    create: schema => schema
  })
}

const { select, insert, update } = toSchemas(pgTable('to_schemas_test', cols(fields)), fields)

describe('toSchemas', () => {
  it('selects every field', () => {
    expect(Object.keys(select.shape)).toEqual(Object.keys(fields))
  })

  it('omits fields that clients can’t set in input and create', () => {
    expect(Object.keys(insert.shape)).toEqual(['name', 'code', 'origin'])
    expect(Object.keys(update.shape)).toEqual(['name', 'code'])
  })

  it('defaults input to output', () => {
    expect(insert.safeParse({ name: '', code: 'a', origin: 'b' }).success).toBe(false)
    expect(update.safeParse({ name: '' }).success).toBe(false)
  })

  it('uses create for inserts and input for updates', () => {
    expect(insert.parse({ name: 'Test', code: 'Ab', origin: 'c' }).code).toBe('ab')
    expect(update.parse({ code: 'Ab' }).code).toBe('AB')
  })

  it('rejects an empty update', () => {
    expect(update.safeParse({}).success).toBe(false)
  })
})
