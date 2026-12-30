import { describe, it, expect } from 'vitest'
import toSlug from './slug.ts'

describe('toSlug', () => {
  it('slugifies a string', () => {
    expect(toSlug('Test Case')).toBe('test-case')
  })

  it('handles non-Latin characters', () => {
    expect(toSlug('日本語')).toBe('日本語')
  })

  it('truncates long slugs', () => {
    const str = '&'.repeat(255)
    const expected = 'and'.repeat(255).slice(0, 255)
    expect(toSlug(str)).toBe(expected)
  })

  it('cuts trailing hyphens after truncating', () => {
    const word = 'a'.repeat(254)
    expect(toSlug(`${word} b`)).toBe(word)
  })

  it.each(['', '???', '🎉'])('returns null for an unsluggable string like "%j"', (str) => {
    expect(toSlug(str)).toBeNull()
  })

  it('returns null if the slug turns out to be a UUID', () => {
    expect(toSlug(crypto.randomUUID())).toBeNull()
  })
})
