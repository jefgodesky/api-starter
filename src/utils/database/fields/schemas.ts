import { z } from '@hono/zod-openapi'
import { createInsertSchema, createSelectSchema, createUpdateSchema, type BuildSchema } from 'drizzle-orm/zod'
import type { Field, Fields, DatabaseTable } from '../../../types.ts'
import t from '../../strings/intl.ts'

const ruleFor = { select: 'output', insert: 'create', update: 'input' } as const
type Operation = keyof typeof ruleFor
type Rules<F extends Fields, O extends Operation> = {
  [K in keyof F as F[K][typeof ruleFor[O]] extends false ? never : K]: F[K][typeof ruleFor[O]]
}

type Schema<T extends DatabaseTable<F>, F extends Fields, O extends Operation> =
  BuildSchema<O, Pick<T['_']['columns'], keyof Rules<F, O> & string>, Rules<F, O>, undefined>

interface Schemas<T extends DatabaseTable<F>, F extends Fields> {
  select: Schema<T, F, 'select'>
  insert: Schema<T, F, 'insert'>
  update: Schema<T, F, 'update'>
}

const buildSchema = <T extends DatabaseTable<F>, F extends Fields>(
  table: T,
  fields: F,
  op: Operation,
  create: (table: T, rules: any) => z.ZodObject<any>
) => {
  const rules = Object.entries<Field>(fields)
    .map(([key, field]) => [key, field[ruleFor[op]]] as const)
    .filter(([_key, rule]) => rule !== false)
  const allowed = Object.fromEntries(rules.map(([key]) => [key, true as const]))
  return create(table, Object.fromEntries(rules)).pick(allowed)
}

const toSchemas = <T extends DatabaseTable<F>, F extends Fields>(
  table: T,
  fields: F
): Schemas<T, F> => ({
  select: buildSchema(table, fields, 'select', createSelectSchema),
  insert: buildSchema(table, fields, 'insert', createInsertSchema),
  update: buildSchema(table, fields, 'update', createUpdateSchema)
    .refine(values => Object.keys(values).length > 0, t('errors.schema.update.empty'))
} as unknown as Schemas<T, F>)

export default toSchemas
