import { describe, it, expect } from 'vitest'
import createSortQuerySchema from './sort.ts'

describe('createSortQuerySchema', () => {
  const schema = createSortQuerySchema(['name', 'created'])

  it('returns an empty array for an empty query', () => {
    expect(schema.parse({})).toEqual({ sort: [] })
  })

  it.each([
    ['name', [{ key: 'name', dir: 'asc' }]],
    ['-name', [{ key: 'name', dir: 'desc' }]],
    ['name,-created', [{ key: 'name', dir: 'asc' }, { key: 'created', dir: 'desc' }]],
    ['-created,name', [{ key: 'created', dir: 'desc' }, { key: 'name', dir: 'asc' }]]
  ])('parses %s', (sort, expected) => {
    expect(schema.parse({ sort })).toEqual({ sort: expected })
  })

  it.each(['', 'nope', 'name,nope', '--name', 'name,', 'names'])('rejects "%s"', sort => {
    expect(schema.safeParse({ sort }).success).toBe(false)
  })
})
