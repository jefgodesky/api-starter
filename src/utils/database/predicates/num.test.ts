import { describe, it, expect } from 'vitest'
import { pgTable, uuid, smallint, timestamp, PgDialect } from 'drizzle-orm/pg-core/index'
import filterNumeric, { type NumericCondition } from './num.ts'

describe('filterNumeric', () => {
  const dialect = new PgDialect()
  const table = pgTable('tests', {
    id: uuid().primaryKey(),
    n: smallint(),
    date: timestamp({ withTimezone: true })
  })

  const filterN = filterNumeric<number>(table.n)
  const renderN = (
    condition: Partial<NumericCondition<number>>
  ): { sql: string, params: unknown[] } | undefined => {
    const predicate = filterN(condition)
    return predicate === undefined ? undefined : dialect.sqlToQuery(predicate)
  }

  it('returns null for an empty condition', () => {
    expect(renderN({})).toBeUndefined()
  })

  it('can filter for an exact match', () => {
    expect(renderN({ eq: 42 })).toEqual({ sql: '"tests"."n" = $1', params: [42] })
  })

  it('can filter for any value in an array', () => {
    expect(renderN({ in: [1, 2, 3] })).toEqual({ sql: '"tests"."n" in ($1, $2, $3)', params: [1, 2, 3] })
  })

  it('can filter for any value greater than X', () => {
    expect(renderN({ gt: 42 })).toEqual({ sql: '"tests"."n" > $1', params: [42] })
  })

  it('can filter for any value greater than or equal to X', () => {
    expect(renderN({ gte: 42 })).toEqual({ sql: '"tests"."n" >= $1', params: [42] })
  })

  it('can filter for any value less than X', () => {
    expect(renderN({ lt: 42 })).toEqual({ sql: '"tests"."n" < $1', params: [42] })
  })

  it('can filter for any value less than or equal to X', () => {
    expect(renderN({ lte: 42 })).toEqual({ sql: '"tests"."n" <= $1', params: [42] })
  })

  it('can filter for any value between two values', () => {
    expect(renderN({ between: [1, 10] })).toEqual({ sql: '"tests"."n" between $1 and $2', params: [1, 10] })
  })

  it('can AND conditions together', () => {
    expect(renderN({ gt: 5, in: [4, 5, 6] })).toEqual({
      sql: '(("tests"."n" in ($1, $2, $3)) and ("tests"."n" > $4))',
      params: [4, 5, 6, 5]
    })
  })

  it('works with dates', () => {
    const filter = filterNumeric<Date>(table.date)
    const now = new Date()
    const start = new Date(now.getTime() - 60000)
    const end = new Date(now.getTime() + 60000)
    expect(dialect.sqlToQuery(filter({ between: [start, end] })!)).toEqual({
      sql: '"tests"."date" between $1 and $2',
      params: [start.toISOString(), end.toISOString()]
    })
  })
})
