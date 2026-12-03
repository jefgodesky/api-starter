import { describe, it, expect } from 'vitest'
import toCacheControl from './control.ts'

describe('toCacheControl', () => {
  it('marks anonymous response as public', () => {
    expect(toCacheControl({ maxAge: 30 }, false)).toBe('public, max-age=30')
  })

  it('marks authenticated response as private', () => {
    expect(toCacheControl({ maxAge: 30 }, true)).toBe('private, max-age=30')
  })

  it('adds stale-while-revalidate', () => {
    expect(toCacheControl({ maxAge: 30, staleWhileRevalidate: 60 }, false))
      .toBe('public, max-age=30, stale-while-revalidate=60')
  })

  it('adds stale-if-error', () => {
    expect(toCacheControl({ maxAge: 30, staleIfError: 300 }, false))
      .toBe('public, max-age=30, stale-if-error=300')
  })
})
