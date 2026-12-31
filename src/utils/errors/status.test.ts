import { describe, it, expect } from 'vitest'
import { HTTPException } from 'hono/http-exception'
import { StatusCodes } from 'http-status-codes'
import getErrorStatus from './status.ts'

describe('getErrorStatus', () => {
  it('returns an HTTPException’s status', () => {
    const err = new HTTPException(StatusCodes.NOT_FOUND, { message: 'Page not found' })
    expect(getErrorStatus(err)).toBe(StatusCodes.NOT_FOUND)
  })

  it('returns 409 for uniqueness violations', () => {
    const err = Object.assign(new Error('Query failed'), { cause: { code: '23505' } })
    expect(getErrorStatus(err)).toBe(StatusCodes.CONFLICT)
  })

  it('returns 400 for invalid text', () => {
    const err = Object.assign(new Error('Query failed'), { cause: { code: '22021' } })
    expect(getErrorStatus(err)).toBe(StatusCodes.BAD_REQUEST)
  })

  it('returns 500 for an unknown error', () => {
    expect(getErrorStatus(new Error('WTF is this?'))).toBe(StatusCodes.INTERNAL_SERVER_ERROR)
  })
})
