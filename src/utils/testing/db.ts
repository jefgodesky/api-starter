import { type Database } from '../../types.ts'

export interface MockQuery {
  method: string
  args: unknown[]
}

export interface MockDB {
  db: Database
  queries: MockQuery[][]
}

const createMockDB = (
  ...results: unknown[][]
): MockDB => {
  const queue = [...results]
  const queries: MockQuery[][] = []

  const createChain = (
    calls: MockQuery[],
    result: unknown[]
  ): unknown => {
    const chain = new Proxy({}, {
      get (_, prop) {
        if (prop === 'then') return (resolve: (v: unknown) => unknown, reject: (e: unknown) => unknown) => Promise.resolve(result).then(resolve, reject)
        return (...args: unknown[]) => {
          calls.push({ method: String(prop), args })
          return chain
        }
      }
    })
    return chain
  }

  const db = new Proxy({}, {
    get (_, prop) {
      return (...args: unknown[]) => {
        const calls: MockQuery[] = [{ method: String(prop), args }]
        queries.push(calls)
        return createChain(calls, queue.shift() ?? [])
      }
    }
  })

  return { db: db as Database, queries }
}

export default createMockDB
