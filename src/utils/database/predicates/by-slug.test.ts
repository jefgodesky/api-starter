import { describe, it, expect } from 'vitest'
import { pgTable, varchar, PgDialect } from 'drizzle-orm/pg-core/index'
import bySlug from './by-slug.ts'

describe('bySlug', () => {
  const dialect = new PgDialect()
  const table = pgTable('tests', { slug: varchar({ length: 255 }).unique() })

  it('matches by slug', () => {
    const slug = 'test'
    const { sql, params } = dialect.sqlToQuery(bySlug(table, slug))
    expect(sql).toBe('"tests"."slug" = $1')
    expect(params).toEqual([slug])
  })
})
