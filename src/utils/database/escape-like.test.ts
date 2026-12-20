import { describe, it, expect } from 'vitest'
import escapeLike from './escape-like.ts'

describe('escapeLike', () => {
  it('leaves ordinary text alone', () => {
    expect(escapeLike('test')).toBe('test')
  })

  it('escapes %', () => {
    expect(escapeLike('50%')).toBe('50\\%')
  })

  it('escapes _', () => {
    expect(escapeLike('a_b')).toBe('a\\_b')
  })

  it('escapes \\', () => {
    expect(escapeLike('c:\\')).toBe('c:\\\\')
  })

  it('escapes every occurrence', () => {
    expect(escapeLike('%_%_')).toBe('\\%\\_\\%\\_')
  })
})
