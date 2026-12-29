import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-orm/zod'
import { serverManagedColumns } from '../../utils/database/repositories/base.ts'
import table from './db/table.ts'

export const select = createSelectSchema(table)
export const insert = createInsertSchema(table, {
  title: schema => schema.min(1),
  description: schema => schema.min(1)
}).omit(serverManagedColumns)
export const update = createUpdateSchema(table).omit(serverManagedColumns)
