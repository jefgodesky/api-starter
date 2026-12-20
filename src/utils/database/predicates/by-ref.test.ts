import { describe, it, expect } from 'vitest'
import { pgTable, varchar, PgDialect, uuid } from 'drizzle-orm/pg-core/index'
import byRef from './by-ref.ts'

describe('byRef', () => {
  const dialect = new PgDialect()
  const table = pgTable('tests', {
    id: uuid().primaryKey(),
    slug: varchar({ length: 255 }).unique()
  })

  it('matches by ID', () => {
    const id = crypto.randomUUID()
    const { sql, params } = dialect.sqlToQuery(byRef(table, id))
    expect(sql).toBe('"tests"."id" = $1')
    expect(params).toEqual([id])
  })

  it('matches by slug', () => {
    const slug = 'test'
    const { sql, params } = dialect.sqlToQuery(byRef(table, slug))
    expect(sql).toBe('"tests"."slug" = $1')
    expect(params).toEqual([slug])
  })
})
