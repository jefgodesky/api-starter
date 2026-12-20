import { eq, type SQL } from 'drizzle-orm'
import { type PgColumn } from 'drizzle-orm/pg-core/index'

const byID = <T extends { id: PgColumn }> (
  table: T,
  id: string
): SQL => eq(table.id, id)

export default byID
