import { describe, it, expect } from 'vitest'
import parseListParams from './list.ts'
import env from '../../env.ts'

describe('parseListParams', () => {
  it('parses list params', () => {
    const { offset, limit, sort } = parseListParams({
      req: {
        url: 'https://test.com/path?i=10&n=25&sort=-name,created'
      }
    })
    expect(offset).toBe(10)
    expect(limit).toBe(25)
    expect(sort).toEqual([
      { key: 'name', dir: 'desc' },
      { key: 'created', dir: 'asc' }
    ])
  })

  it('returns defaults if params aren’t set', () => {
    const { offset, limit, sort } = parseListParams({
      req: {
        url: 'https://test.com/path'
      }
    })
    expect(offset).toBe(0)
    expect(limit).toBe(env.DEFAULT_PAGE_SIZE)
    expect(sort).toEqual([])
  })
})
