import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-orm/zod'
import table from './db/table.ts'

export const select = createSelectSchema(table)
export const insert = createInsertSchema(table)
export const update = createUpdateSchema(table)
