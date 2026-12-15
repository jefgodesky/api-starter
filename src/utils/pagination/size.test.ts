import { describe, afterEach, it, expect, vi } from 'vitest'

describe('getPageSize', () => {
  const setEnv = async (
    defaultPageSize: number = 10,
    maxPageSize: number = 100
  ): Promise<(requested?: number | undefined | null) => number> => {
    vi.resetModules()
    vi.stubEnv('DEFAULT_PAGE_SIZE', defaultPageSize.toString())
    vi.stubEnv('MAX_PAGE_SIZE', maxPageSize.toString())
    return (await import('./size.ts')).default
  }

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('returns default if given nothing', async () => {
    const getPageSize = await setEnv()
    expect(getPageSize()).toBe(10)
  })

  it.each([undefined, null])('returns default if given %s', async val => {
    const getPageSize = await setEnv()
    expect(getPageSize(val)).toBe(10)
  })

  it('bumps a negative value up to 1', async () => {
    const getPageSize = await setEnv()
    expect(getPageSize(-1)).toBe(1)
  })

  it('bumps 0 up to 1', async () => {
    const getPageSize = await setEnv()
    expect(getPageSize(0)).toBe(1)
  })

  it('keeps a value between 1 and max', async () => {
    const getPageSize = await setEnv()
    expect(getPageSize(42)).toBe(42)
  })

  it('knocks a value above max down to max', async () => {
    const getPageSize = await setEnv()
    expect(getPageSize(54321)).toBe(100)
  })
})
