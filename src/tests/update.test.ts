import { describe, afterAll, it, expect } from 'vitest'
import { sql } from 'drizzle-orm'
import db from '../db.ts'
import env from '../env.ts'

const { RUN_INT_TESTS } = env

describe.runIf(RUN_INT_TESTS)('set_updated', () => {
  afterAll(async () => {
    await db.$client.end()
  })

  it('attaches set_updated to every table with an updated column', async () => {
    const { rows } = await db.execute<{ table_name: string }>(sql`
      SELECT c.table_name
      FROM information_schema.columns c
      WHERE c.table_schema = 'public'
        AND c.column_name = 'updated'
        AND NOT EXISTS (
          SELECT 1 FROM information_schema.triggers t
          WHERE t.event_object_table = c.table_name
            AND t.action_statement LIKE '%set_updated%'
        )
    `)
    expect(rows.map(r => r.table_name)).toEqual([])
  })
})
