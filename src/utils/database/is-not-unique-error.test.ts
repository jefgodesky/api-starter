import { describe, it, expect } from 'vitest'
import { type DrizzleQueryError } from 'drizzle-orm'
import { type DatabaseError } from 'pg'
import isNotUniqueError from './is-not-unique-error.ts'

describe('isNotUniqueError', () => {
  it('rejects if not given an error', () => {
    expect(isNotUniqueError({})).toBe(false)
  })

  it('rejects if given an error without cause', () => {
    const err = { cause: {} } as DrizzleQueryError
    expect(isNotUniqueError(err)).toBe(false)
  })

  it('rejects if types match but not code', () => {
    const cause = { code: 'nope' } as DatabaseError
    const err = { cause } as unknown as DrizzleQueryError
    expect(isNotUniqueError(err)).toBe(false)
  })

  it('accepts if the cause is not unique violation error', () => {
    const cause = { code: '23505' } as DatabaseError
    const err = { cause } as unknown as DrizzleQueryError
    expect(isNotUniqueError(err)).toBe(true)
  })
})
