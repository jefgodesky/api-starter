import { pgTable, text } from 'drizzle-orm/pg-core/index'
import { sluggerTable } from '../../../utils/database/repositories/slugger.ts'

const table = pgTable('widgets', {
  ...sluggerTable,
  description: text()
})

export default table
