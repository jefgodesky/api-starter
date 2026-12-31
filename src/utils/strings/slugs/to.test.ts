import { describe, it, expect } from 'vitest'
import { isUUID } from '@revolutionarygamesco/common'
import toSlug, { SLUG_PATTERN } from './to.ts'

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

  it.each(['', '???', '🎉'])('generates a random slug for an unsluggable string like %j', (str) => {
    const slug = toSlug(str)
    expect(slug).toMatch(SLUG_PATTERN)
    expect(toSlug(str)).not.toBe(slug)
  })

  it('creates a random slug if the slug turns out to be a UUID', () => {
    const uuid = crypto.randomUUID()
    const slug = toSlug(uuid)
    expect(slug).not.toBe(uuid)
    expect(slug).toMatch(SLUG_PATTERN)
    expect(isUUID(slug)).toBe(false)
  })
})
