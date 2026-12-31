import { describe, it, expect } from 'vitest'
import generateSlug from './gen.ts'

describe('generateSlug', () => {
  it('generates a random slug', () => {
    const actual = generateSlug()
    expect(actual.length).toBe(10)
    expect(actual).toMatch(/^[a-z0-9]{10}$/)
  })
})
