import { describe, beforeAll, beforeEach, afterEach, afterAll, it, expect } from 'vitest'
import { sql, eq, asc, desc, type SQL } from 'drizzle-orm'
import { pgTable, uuid, char, varchar, timestamp, PgDialect } from 'drizzle-orm/pg-core'
import { generateDrizzleJson, generateMigration } from 'drizzle-kit/api-postgres'
import { isUUID } from '@revolutionarygamesco/common'
import createMockDB, { type MockQuery } from '../testing/db.ts'
import env from '../../env.ts'
import db from '../../db.ts'
import BaseRepository from './repository.ts'

const { RUN_INT_TESTS } = env

const tableName = 'repo_test'
const table = pgTable(tableName, {
  id: uuid().defaultRandom().primaryKey(),
  name: varchar({ length: 255 }).notNull(),
  permissions: char({ length: 2 }).default('64').notNull(),
  created: timestamp().defaultNow().notNull(),
  updated: timestamp().defaultNow().notNull()
})

const render = (clause: unknown) => new PgDialect().sqlToQuery(clause as SQL)

describe('BaseRepository', () => {
  const id = crypto.randomUUID()
  const created = new Date()
  const record = { id, name: 'Test', created }

  describe('Against a mocked database', () => {
    const getArgs = (queries: MockQuery[][], method: string): unknown[] | undefined => {
      return queries[0].find(c => c.method === method)?.args
    }

    describe('get', () => {
      it('fetches a record by ID', async () => {
        const { db, queries } = createMockDB([record])
        const actual = await new BaseRepository(table, db).get(id)
        expect(queries).toEqual([[
          { method: 'select', args: [] },
          { method: 'from', args: [table] },
          { method: 'where', args: [eq(table.id, id)] },
          { method: 'limit', args: [1] }
        ]])
        expect(actual).toEqual(record)
      })

      it('returns null if no such record exists', async () => {
        const { db } = createMockDB([])
        expect(await new BaseRepository(table, db).get(id)).toBeNull()
      })
    })

    describe('list', () => {
      it('applies offset and limit', async () => {
        const { db, queries } = createMockDB([record], [{ total: 1 }])
        await new BaseRepository(table, db).list(20, 10)
        expect(getArgs(queries, 'offset')).toEqual([20])
        expect(getArgs(queries, 'limit')).toEqual([10])
      })

      it('orders by created', async () => {
        const { db, queries } = createMockDB([record], [{ total: 1 }])
        await new BaseRepository(table, db).list(0, 10)
        expect(getArgs(queries, 'orderBy')).toEqual([desc(table.created)])
      })

      it('can be reordered by child classes', async () => {
        class IDOrderedRepository extends BaseRepository<typeof table> {
          protected override get order () { return asc(this.table.id) }
        }

        const { db, queries } = createMockDB([record], [{ total: 1 }])
        await new IDOrderedRepository(table, db).list(0, 10)
        expect(getArgs(queries, 'orderBy')).toEqual([asc(table.id)])
      })

      it('returns the records for that page and the total', async () => {
        const { db } = createMockDB([record], [{ total: 42 }])
        const { records, total } = await new BaseRepository(table, db).list(0, 10)
        expect(records).toEqual([record])
        expect(total).toBe(42)
      })
    })

    describe('create', () => {
      it('inserts the values', async () => {
        const { db, queries } = createMockDB([record])
        const actual = await new BaseRepository(table, db).create({ name: 'Test' })
        expect(getArgs(queries, 'values')).toEqual([{ name: 'Test' }])
        expect(actual).toEqual(record)
      })
    })

    describe('update', () => {
      const name = 'Updated Name'

      it('updates the record', async () => {
        const { db, queries } = createMockDB([record])
        const actual = await new BaseRepository(table, db).update(id, { name })
        expect(getArgs(queries, 'set')).toEqual([{ name }])
        expect(render(queries[0].find(c => c.method === 'where')?.args[0]).params).toEqual([id])
        expect(actual).toEqual(record)
      })

      it('returns null if no such record exists', async () => {
        const { db } = createMockDB([])
        expect(await new BaseRepository(table, db).update(id, { name })).toBeNull()
      })
    })

    describe('delete', () => {
      it('returns true if the record was found and deleted', async () => {
        const { db } = createMockDB([{ id }])
        expect(await new BaseRepository(table, db).delete(id)).toBe(true)
      })

      it('returns false if no such record exists', async () => {
        const { db } = createMockDB([])
        expect(await new BaseRepository(table, db).delete(id)).toBe(false)
      })
    })
  })

  describe.runIf(RUN_INT_TESTS)('Against a real database', () => {
    const repo = new BaseRepository(table, db)
    let created: typeof table.$inferSelect

    beforeAll(async () => {
      const empty = await generateDrizzleJson({})
      const schema = await generateDrizzleJson({ table })
      const statements = await generateMigration(empty, schema)
      for (const statement of statements) await db.execute(sql.raw(statement))
    })

    beforeEach(async () => {
      created = await repo.create({ name: 'Test' })
    })

    afterEach(async () => {
      await db.execute(`TRUNCATE ${tableName}`)
    })

    afterAll(async () => {
      await db.execute(sql`DROP TABLE IF EXISTS ${table}`)
      await db.$client.end()
    })

    it('creates a record', () => {
      expect(isUUID(created.id)).toBe(true)
    })

    it('can fetch a record', async () => {
      expect(await repo.get(created.id)).toEqual(created)
    })

    it('can page through records', async () => {
      await repo.create({ name: 'Test 2' })
      await repo.create({ name: 'Test 3' })
      const { records, total } = await repo.list(1, 1)
      expect(total).toBe(3)
      expect(records).toHaveLength(1)
    })

    it('can patch a record', async () => {
      const name = 'Updated Test'
      const patched = await repo.update(created.id, { name })
      expect(patched?.name).toBe(name)
    })

    it('can delete a record', async () => {
      expect(await repo.delete(created.id)).toBe(true)
      expect(await repo.get(created.id)).toBeNull()
      expect(await repo.delete(created.id)).toBe(false)
    })
  })
})
