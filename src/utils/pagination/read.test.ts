import { describe, beforeEach, afterEach, it, expect, vi } from 'vitest'

describe('readPagination', () => {
  let readPagination: (url: URL) => { offset: number, limit: number }

  const setEnv = async (): Promise<void> => {
    vi.resetModules()
    vi.stubEnv('DEFAULT_PAGE_SIZE', '10')
    vi.stubEnv('MAX_PAGE_SIZE', '100')
    readPagination = (await import('./read.ts')).default
  }

  beforeEach(async () => {
    await setEnv()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('reads pagination values from search parameters', () => {
    const { offset, limit } = readPagination(new URL('https://test.com/path?a=1&i=40&n=20'))
    expect(offset).toBe(40)
    expect(limit).toBe(20)
  })

  it('defaults offset to 0', () => {
    const { offset, limit } = readPagination(new URL('https://test.com/path?a=1&n=20'))
    expect(offset).toBe(0)
    expect(limit).toBe(20)
  })

  it('defaults limit to environment variable', () => {
    const { offset, limit } = readPagination(new URL('https://test.com/path?a=1&i=20'))
    expect(offset).toBe(20)
    expect(limit).toBe(10)
  })

  it('reduces limit to maximum', () => {
    const { offset, limit } = readPagination(new URL('https://test.com/path?n=999'))
    expect(offset).toBe(0)
    expect(limit).toBe(100)
  })

  it('raises limit to 1', () => {
    const { offset, limit } = readPagination(new URL('https://test.com/path?n=0'))
    expect(offset).toBe(0)
    expect(limit).toBe(1)
  })
})
