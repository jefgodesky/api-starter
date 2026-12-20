import { describe, it, expect } from 'vitest'
import { pgTable, uuid, varchar, PgDialect } from 'drizzle-orm/pg-core/index'
import filterText, { type TextCondition } from './text.ts'

describe('filterText', () => {
  const dialect = new PgDialect()
  const table = pgTable('tests', {
    id: uuid().primaryKey(),
    name: varchar({ length: 255 })
  })

  const filter = filterText(table.name)
  const render = (
    condition: Partial<TextCondition>
  ): { sql: string, params: unknown[] } | undefined => {
    const predicate = filter(condition)
    return predicate === undefined ? undefined : dialect.sqlToQuery(predicate)
  }

  it('returns null for an empty condition', () => {
    expect(render({})).toBeUndefined()
  })

  it('can filter for an exact match', () => {
    expect(render({ eq: 'X' })).toEqual({ sql: '"tests"."name" = $1', params: ['X'] })
  })

  it('can filter for any value in an array', () => {
    expect(render({ in: ['X', 'Y'] })).toEqual({ sql: '"tests"."name" in ($1, $2)', params: ['X', 'Y'] })
  })

  it('can filter for text that contains a string', () => {
    expect(render({ contains: 'X' })).toEqual({ sql: '"tests"."name" ilike $1', params: ['%X%'] })
  })

  it('can filter for text that starts with a string', () => {
    expect(render({ starts: 'X' })).toEqual({ sql: '"tests"."name" ilike $1', params: ['X%'] })
  })

  it('can filter for text that ends with a string', () => {
    expect(render({ ends: 'X' })).toEqual({ sql: '"tests"."name" ilike $1', params: ['%X'] })
  })

  it('can AND conditions together', () => {
    expect(render({ starts: 'X', ends: 'Y' })).toEqual({
      sql: '(("tests"."name" ilike $1) and ("tests"."name" ilike $2))',
      params: ['X%', '%Y']
    })
  })
})
