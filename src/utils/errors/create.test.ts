import { describe, it, expect } from 'vitest'
import { HTTPException } from 'hono/http-exception'
import { statusCodes, type ErrorKey } from './codes.ts'
import t from '../strings/intl.ts'
import createError from './create.ts'

describe('createError', () => {
  it('creates an HTTPException', () => {
    expect(createError('notFound')).toBeInstanceOf(HTTPException)
  })

  it('relays cause', () => {
    const cause = { type: { cap: 'Test', lower: 'test' } }
    expect(createError('notFound', cause).cause).toBe(cause)
  })

  it.each(Object.keys(statusCodes) as ErrorKey[])('provides a status and messages for %s', (key) => {
    expect(createError(key).status).toBe(statusCodes[key])
    for (const field of ['title', 'detail']) {
      const path = `errors.http.${key}.${field}`
      expect(t(path)).not.toBe(t('not-found', { key: path }))
    }
  })
})
