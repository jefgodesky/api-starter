import { describe, it, expect } from 'vitest'
import parseSort from './sort.ts'

describe('parseSort', () => {
  it('returns an empty array if there is no sort param', () => {
    const url = new URL('https://test.com/path')
    expect(parseSort(url)).toEqual([])
  })

  it('can parse a sort param', () => {
    const url = new URL('https://test.com/path?sort=name')
    expect(parseSort(url)).toEqual([{ key: 'name', dir: 'asc' }])
  })

  it('can parse a descending sort', () => {
    const url = new URL('https://test.com/path?sort=-name')
    expect(parseSort(url)).toEqual([{ key: 'name', dir: 'desc' }])
  })

  it('can parse multiple parameters', () => {
    const url = new URL('https://test.com/path?sort=-updated,name')
    expect(parseSort(url)).toEqual([
      { key: 'updated', dir: 'desc' },
      { key: 'name', dir: 'asc' }
    ])
  })
})
