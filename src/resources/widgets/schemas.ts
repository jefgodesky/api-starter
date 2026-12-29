import { z } from '@hono/zod-openapi'
import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-orm/zod'
import { serverManagedColumns } from '../../utils/database/repositories/base.ts'
import table from './db/table.ts'

const inputValidation = {
  title: (schema: z.ZodString) => schema.min(1),
  description: (schema: z.ZodString) => schema.min(1)
}

export const select = createSelectSchema(table)
export const insert = createInsertSchema(table, inputValidation).omit(serverManagedColumns)
export const update = createUpdateSchema(table).omit(serverManagedColumns)
