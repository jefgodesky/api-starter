import { describe, it, expect } from 'vitest'
import { type DrizzleQueryError } from 'drizzle-orm'
import { type DatabaseError } from 'pg'
import isInvalidTextError from './is-invalid-text-error.ts'

describe('isInvalidTextError', () => {
  it('rejects if not given an error', () => {
    expect(isInvalidTextError({})).toBe(false)
  })

  it('rejects if given an error without cause', () => {
    const err = { cause: {} } as DrizzleQueryError
    expect(isInvalidTextError(err)).toBe(false)
  })

  it('rejects if types match but not code', () => {
    const cause = { code: 'nope' } as DatabaseError
    const err = { cause } as unknown as DrizzleQueryError
    expect(isInvalidTextError(err)).toBe(false)
  })

  it('accepts if the cause is an invalid text error', () => {
    const cause = { code: '22021' } as DatabaseError
    const err = { cause } as unknown as DrizzleQueryError
    expect(isInvalidTextError(err)).toBe(true)
  })
})
