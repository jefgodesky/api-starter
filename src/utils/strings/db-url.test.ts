import { describe, afterEach, it, expect, vi } from 'vitest'

describe('getDBURL', () => {
  const setEnv = async (): Promise<(params?: Record<string, string>) => string> => {
    vi.resetModules()
    vi.stubEnv('POSTGRES_PASSWORD', 'password')
    vi.stubEnv('POSTGRES_USER', 'user')
    vi.stubEnv('POSTGRES_DB', 'db')
    vi.stubEnv('POSTGRES_HOST', 'host')
    vi.stubEnv('POSTGRES_PORT', '5432')
    return (await import('./db-url.ts')).default
  }

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('returns the database URL', async () => {
    const getDBURL = await setEnv()
    expect(getDBURL()).toBe('postgresql://user:password@host:5432/db')
  })

  it('can add params', async () => {
    const getDBURL = await setEnv()
    expect(getDBURL({ a: '1', b: '2' })).toBe('postgresql://user:password@host:5432/db?a=1&b=2')
  })
})
