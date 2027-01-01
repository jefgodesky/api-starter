import { type Database } from '../../../types.ts'
import SluggerRepository from '../../../utils/database/repositories/slugger/repo.ts'
import table from './table.ts'
import db from '../../../db.ts'

export type WidgetRecord = typeof table.$inferSelect

class WidgetRepository extends SluggerRepository<typeof table> {
  constructor (database: Database = db) {
    super(table, database)
  }
}

export default WidgetRepository
