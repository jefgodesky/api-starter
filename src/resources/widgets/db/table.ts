import { pgTable, varchar, text } from 'drizzle-orm/pg-core/index'
import { baseTable } from '../../../utils/database/repositories/base.ts'

const table = pgTable('widgets', {
  ...baseTable,
  name: varchar({ length: 255 }).notNull(),
  description: text()
})

export default table
