import { z } from '@hono/zod-openapi'
import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-orm/zod'
import { serverManagedColumns } from '../../utils/database/repositories/base.ts'
import { sluggerSchema, sluggerInputSchema } from '../../utils/database/repositories/slugger.ts'
import t from '../../utils/strings/intl.ts'
import table from './db/table.ts'

const fields = {
  ...sluggerSchema,
  description: (schema: z.ZodString) => schema.min(1).openapi({ description: t('docs.widgets.fields.description.desc'), example: t('docs.widgets.fields.description.example') })
}

const inputFields = { ...fields, ...sluggerInputSchema }

export const select = createSelectSchema(table, fields)
export const insert = createInsertSchema(table, inputFields).omit(serverManagedColumns)
export const update = createUpdateSchema(table, inputFields)
  .omit(serverManagedColumns)
  .refine(values => Object.keys(values).length > 0, t('errors.schema.update.empty'))
