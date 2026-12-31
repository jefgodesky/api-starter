import { type PgColumn, type PgTable } from 'drizzle-orm/pg-core/index'
import { type InferInsertModel, type InferSelectModel } from 'drizzle-orm'
import { varchar } from 'drizzle-orm/pg-core'
import { type z } from '@hono/zod-openapi'
import { isUUID } from '@revolutionarygamesco/common'
import toSlug, { SLUG_LENGTH, SLUG_PATTERN } from '../../strings/slugs/to.ts'
import generateSlug from '../../strings/slugs/gen.ts'
import byRef from '../predicates/by-ref.ts'
import t from '../../strings/intl.ts'
import BaseRepository, { baseTable, baseSchema, type BaseTable } from './base.ts'

export type SluggerTable = BaseTable & {
  title: PgColumn
  slug: PgColumn
}

export const sluggerTable = {
  ...baseTable,
  title: varchar({ length: 255 }).notNull(),
  slug: varchar({ length: SLUG_LENGTH }).notNull().unique().$defaultFn(generateSlug)
}

export const sluggerSchema = {
  ...baseSchema,
  title: (schema: z.ZodString) => schema.min(1).openapi({ description: t('docs.base.title.desc'), example: t('docs.base.title.example') }),
  slug: (schema: z.ZodString) => schema.min(1).openapi({ description: t('docs.base.slug.desc'), example: t('docs.base.slug.example') })
}

export const sluggerInputSchema = {
  title: (schema: z.ZodString) => sluggerSchema.title(schema.trim()),
  slug: (schema: z.ZodString) => sluggerSchema.slug(
    schema
      .regex(SLUG_PATTERN, t('errors.schema.slug.format'))
      .refine(slug => !isUUID(slug), t('errors.schema.slug.uuid'))
  ).openapi({ pattern: SLUG_PATTERN.source })
}

export const sluggerInsertSchema = {
  ...sluggerInputSchema,
  slug: (schema: z.ZodString) => sluggerInputSchema.slug(schema)
    .nullable()
    .transform(slug => slug ?? undefined)
}

class SluggerRepository<T extends SluggerTable> extends BaseRepository<T> {
  protected override get t (): PgTable {
    return this.table as PgTable
  }

  async create (
    values: InferInsertModel<T>
  ): Promise<InferSelectModel<T>> {
    const { title, slug } = values as { title: string, slug?: string | null }
    return await super.create({
      ...values,
      slug: slug ?? toSlug(title)
    })
  }

  async get (id: string): Promise<InferSelectModel<T> | null> {
    return await this.find(byRef(this.table, id))
  }

  async update (
    id: string,
    values: Partial<InferInsertModel<T>>
  ): Promise<InferSelectModel<T> | null> {
    const [row] = await this.db.update(this.t)
      .set(values)
      .where(byRef(this.table, id))
      .returning()
    return row as InferSelectModel<T> ?? null
  }

  async delete (id: string): Promise<boolean> {
    const row = await this.db.delete(this.t)
      .where(byRef(this.table, id))
      .returning({ id: this.table.id })
    return row.length > 0
  }
}

export default SluggerRepository
