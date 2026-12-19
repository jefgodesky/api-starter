import { pgTable, varchar, text } from 'drizzle-orm/pg-core/index'
import { baseTable } from '../../../utils/classes/repository.ts'

const table = pgTable('widgets', {
  ...baseTable,
  name: varchar({ length: 255 }).notNull(),
  description: text()
})

export default table
