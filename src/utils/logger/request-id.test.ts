import { describe, it, expect } from 'vitest'
import { isUUID } from '@revolutionarygamesco/common'
import getRequestId from './request-id.ts'

const request = (
  headers?: HeadersInit
): Request => new Request('http://localhost/v1', { headers })

describe('getRequestId', () => {
  it('uses the request ID it’s given', () => {
    const id = crypto.randomUUID()
    expect(getRequestId(request({ 'X-Request-Id': id }))).toBe(id)
  })

  it('generates a UUID if there isn’t one', () => {
    expect(isUUID(getRequestId(request()))).toBe(true)
    expect(isUUID(getRequestId(request({ 'X-Request-Id': '' })))).toBe(true)
  })
})
