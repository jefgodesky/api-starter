import { describe, it, expect } from 'vitest'
import { type z } from '@hono/zod-openapi'
import { text } from 'drizzle-orm/pg-core'
import createField from './field.ts'

describe('createField', () => {
  const column = text()
  const output = (schema: z.ZodString) => schema.min(1)
  const input = (schema: z.ZodString) => schema.trim()
  const create = (schema: z.ZodString) => schema.toLowerCase()

  it('defaults input and create to output', () => {
    expect(createField({ column, output })).toEqual({ column, output, input: output, create: output })
  })

  it('defaults create to input', () => {
    expect(createField({ column, output, input })).toEqual({ column, output, input, create: input })
    expect(createField({ column, output, input: false })).toEqual({ column, output, input: false, create: false })
  })

  it('keeps what it’s given', () => {
    expect(createField({ column, output, input, create })).toEqual({ column, output, input, create })
  })

  it('rejects rules that don’t match the column at compile time', () => {
    const wrong = (schema: z.ZodNumber) => schema
    // @ts-expect-error A number rule can’t apply to a text column.
    createField({ column, output: wrong })
    // @ts-expect-error A number rule can’t apply to a text column.
    createField({ column, output, input: wrong })
    // @ts-expect-error A number rule can’t apply to a text column.
    createField({ column, output, create: wrong })
  })
})
