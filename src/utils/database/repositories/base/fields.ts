import { type SQL } from 'drizzle-orm'
import { type DatabaseTable } from '../../../../types.ts'
import { uuid, timestamp } from 'drizzle-orm/pg-core'
import t from '../../../strings/intl.ts'
import createField from '../../fields/field.ts'

const baseFields = {
  id: createField({
    column: uuid().defaultRandom().notNull().primaryKey(),
    output: schema => schema.openapi({ description: t('docs.base.id.desc'), example: t('docs.base.id.example') }),
    input: false
  }),
  created: createField({
    column: timestamp({ withTimezone: true }).defaultNow().notNull(),
    output: schema => schema.openapi({ description: t('docs.base.created.desc'), example: t('docs.base.created.example') }),
    input: false
  }),
  updated: createField({
    column: timestamp({ withTimezone: true }).defaultNow().notNull(),
    output: schema => schema.openapi({ description: t('docs.base.updated.desc'), example: t('docs.base.updated.example') }),
    input: false
  })
}

export type BaseTable = DatabaseTable<typeof baseFields>
export type Predicate<T extends BaseTable> = (table: T, id: string) => SQL
export default baseFields
