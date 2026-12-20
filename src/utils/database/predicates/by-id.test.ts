import { describe, it, expect } from 'vitest'
import { pgTable, uuid, PgDialect } from 'drizzle-orm/pg-core/index'
import byID from './by-id.ts'

describe('byID', () => {
  const dialect = new PgDialect()
  const table = pgTable('tests', { id: uuid().primaryKey() })

  it('matches by ID', () => {
    const id = crypto.randomUUID()
    const { sql, params } = dialect.sqlToQuery(byID(table, id))
    expect(sql).toBe('"tests"."id" = $1')
    expect(params).toEqual([id])
  })
})
