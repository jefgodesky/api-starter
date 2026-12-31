import { z } from '@hono/zod-openapi'
import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-orm/zod'
import { serverManagedColumns } from '../../utils/database/repositories/base.ts'
import { sluggerSchema, sluggerInputSchema, sluggerInsertSchema } from '../../utils/database/repositories/slugger.ts'
import t from '../../utils/strings/intl.ts'
import table from './db/table.ts'

const fields = {
  ...sluggerSchema,
  description: (schema: z.ZodString) => schema.min(1).openapi({ description: t('docs.widgets.fields.description.desc'), example: t('docs.widgets.fields.description.example') })
}

export const select = createSelectSchema(table, fields)
export const insert = createInsertSchema(table, { ...fields, ...sluggerInsertSchema }).omit(serverManagedColumns)
export const update = createUpdateSchema(table, { ...fields, ...sluggerInputSchema })
  .omit(serverManagedColumns)
  .refine(values => Object.keys(values).length > 0, t('errors.schema.update.empty'))
