import { generateDrizzleJson, generateMigration } from 'drizzle-kit/api-postgres'
import { type PgTable } from 'drizzle-orm/pg-core/index'
import { sql } from 'drizzle-orm'
import { type Database } from '../../db.ts'

const createTestDBTable = async (
  name: string,
  table: PgTable,
  db: Database
): Promise<void> => {
  const empty = await generateDrizzleJson({})
  const schema = await generateDrizzleJson({ table })
  const statements = await generateMigration(empty, schema)
  await db.transaction(async tx => {
    for (const statement of statements) await tx.execute(sql.raw(statement))
    await tx.execute(sql.raw(`
      CREATE TRIGGER ${name}_set_updated
        BEFORE UPDATE ON ${name}
        FOR EACH ROW EXECUTE FUNCTION set_updated()
    `))
  })
}

export default createTestDBTable
