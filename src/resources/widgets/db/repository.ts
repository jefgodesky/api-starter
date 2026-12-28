import SluggerRepository from '../../../utils/database/repositories/slugger.ts'
import table from './table.ts'
import db, { type Database } from '../../../db.ts'

export type WidgetRecord = typeof table.$inferSelect
export type NewWidget = typeof table.$inferInsert

class WidgetRepository extends SluggerRepository<typeof table> {
  constructor (database: Database = db) {
    super(table, database)
  }
}

export default WidgetRepository
