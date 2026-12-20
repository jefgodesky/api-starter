import { describe, it, expect } from 'vitest'
import createSortQuerySchema from './sort.ts'

describe('createSortQuerySchema', () => {
  const schema = createSortQuerySchema(['name', 'created'])

  it('accepts an empty query', () => {
    expect(schema.safeParse({}).success).toBe(true)
  })

  it.each(['name', '-name', 'name,-created', '-created,name'])('accepts %s', sort => {
    expect(schema.safeParse({ sort }).success).toBe(true)
  })

  it.each(['', 'nope', 'name,nope', '--name', 'name,', 'names'])('rejects "%s"', sort => {
    expect(schema.safeParse({ sort }).success).toBe(false)
  })
})
