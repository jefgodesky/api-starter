import { describe, beforeAll, beforeEach, afterEach, afterAll, it, expect } from 'vitest'
import { sql, type SQL } from 'drizzle-orm'
import { pgTable, PgDialect } from 'drizzle-orm/pg-core'
import createMockDB, { type MockQuery } from '../../../testing/db.ts'
import createTestDBTable from '../../../testing/db-table.ts'
import isNotUniqueError from '../../is-not-unique-error.ts'
import env from '../../../../env.ts'
import db from '../../../../db.ts'
import sluggerFields from './fields.ts'
import cols from '../../fields/cols.ts'
import SluggerRepository from './repo.ts'

const { RUN_INT_TESTS } = env

const tableName = 'slugger_test'
const table = pgTable(tableName, cols(sluggerFields))

const render = (clause: unknown) => new PgDialect().sqlToQuery(clause as SQL)

describe('SluggerRepository', () => {
  const id = crypto.randomUUID()
  const slug = 'test'
  const created = new Date()
  const record = { id, slug, title: 'Test', created }

  describe('Against a mocked database', () => {
    const getArgs = (queries: MockQuery[][], method: string): unknown[] | undefined => {
      return queries[0].find(c => c.method === method)?.args
    }

    describe('create', () => {
      it('can handle non-Latin slugs', async () => {
        const nonLatin = { id, title: '日本語', slug: '日本語', created: new Date(), updated: new Date() }
        const { db, queries } = createMockDB([nonLatin])
        const actual = await new SluggerRepository(table, db).create({ title: nonLatin.title })
        expect(getArgs(queries, 'values')).toEqual([{ title: nonLatin.title, slug: nonLatin.slug }])
        expect(actual).toEqual(nonLatin)
      })
    })

    describe('get', () => {
      it('fetches a record by ID', async () => {
        const { db } = createMockDB([record])
        const actual = await new SluggerRepository(table, db).get(id)
        expect(actual).toEqual(record)
      })

      it('fetches a record by slug', async () => {
        const { db } = createMockDB([record])
        const actual = await new SluggerRepository(table, db).get(slug)
        expect(actual).toEqual(record)
      })

      it('returns null if no such record exists', async () => {
        const { db } = createMockDB([])
        expect(await new SluggerRepository(table, db).get(id)).toBeNull()
        expect(await new SluggerRepository(table, db).get(slug)).toBeNull()
      })
    })

    describe('update', () => {
      const title = 'Updated Name'

      it('updates the record by ID', async () => {
        const { db, queries } = createMockDB([record])
        const actual = await new SluggerRepository(table, db).update(id, { title })
        expect(getArgs(queries, 'set')).toEqual([{ title }])
        expect(render(queries[0].find(c => c.method === 'where')?.args[0]).params).toEqual([id])
        expect(actual).toEqual(record)
      })

      it('updates the record by slug', async () => {
        const { db, queries } = createMockDB([record])
        const actual = await new SluggerRepository(table, db).update(slug, { title })
        expect(getArgs(queries, 'set')).toEqual([{ title }])
        expect(render(queries[0].find(c => c.method === 'where')?.args[0]).params).toEqual([slug])
        expect(actual).toEqual(record)
      })

      it('returns null if no such record exists', async () => {
        const { db } = createMockDB([])
        expect(await new SluggerRepository(table, db).update(id, { title })).toBeNull()
        expect(await new SluggerRepository(table, db).update(slug, { title })).toBeNull()
      })
    })

    describe('delete', () => {
      it('deletes by ID', async () => {
        const { db } = createMockDB([{ id }])
        expect(await new SluggerRepository(table, db).delete(id)).toBe(true)
      })

      it('deletes by slug', async () => {
        const { db } = createMockDB([{ id }])
        expect(await new SluggerRepository(table, db).delete(slug)).toBe(true)
      })

      it('returns false if no such record exists', async () => {
        const { db } = createMockDB([])
        expect(await new SluggerRepository(table, db).delete(id)).toBe(false)
        expect(await new SluggerRepository(table, db).delete(slug)).toBe(false)
      })
    })
  })

  describe.runIf(RUN_INT_TESTS)('Against a real database', () => {
    const repo = new SluggerRepository(table, db)
    let created: typeof table.$inferSelect
    let slug: string = 'nope'

    beforeAll(async () => {
      await createTestDBTable(tableName, table, db)
    })

    beforeEach(async () => {
      created = await repo.create({ title: 'Test' })
      if (created.slug) slug = created.slug
    })

    afterEach(async () => {
      await db.execute(`TRUNCATE ${tableName}`)
    })

    afterAll(async () => {
      await db.execute(sql`DROP TABLE IF EXISTS ${table}`)
      await db.$client.end()
    })

    it('won’t create a duplicate slug', async () => {
      try {
        await repo.create({ title: 'Test' })
        expect(true, 'Error should have thrown.').toBe(false)
      } catch (err) {
        expect(isNotUniqueError(err)).toBe(true)
      }
    })

    it('defaults the slug to the slugified name', () => {
      expect(slug).toBe('test')
    })

    it('can fetch a record by ID', async () => {
      expect(await repo.get(created.id)).toEqual(created)
    })

    it('can fetch a record by slug', async () => {
      expect(await repo.get(slug)).toEqual(created)
    })

    it('can patch a record by ID', async () => {
      const title = 'Updated Test'
      const patched = await repo.update(created.id, { title })
      expect(patched?.title).toBe(title)
    })

    it('can patch a record by slug', async () => {
      const title = 'Updated Test'
      const patched = await repo.update(slug, { title })
      expect(patched?.title).toBe(title)
    })

    it('can delete a record by ID', async () => {
      expect(await repo.delete(created.id)).toBe(true)
      expect(await repo.get(created.id)).toBeNull()
      expect(await repo.delete(created.id)).toBe(false)
    })

    it('can delete a record by slug', async () => {
      expect(await repo.delete(slug)).toBe(true)
      expect(await repo.get(created.id)).toBeNull()
      expect(await repo.delete(slug)).toBe(false)
    })
  })
})
