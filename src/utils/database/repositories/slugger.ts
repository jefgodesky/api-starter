import { z } from '@hono/zod-openapi'
import { varchar, type PgColumn } from 'drizzle-orm/pg-core'
import { type InferInsertModel, type InferSelectModel } from 'drizzle-orm'
import type { BaseTable, Predicate } from '../../../types.ts'
import toSlug, { SLUG_LENGTH, SLUG_PATTERN } from '../../strings/slugs/to.ts'
import generateSlug from '../../strings/slugs/gen.ts'
import byRef from '../predicates/by-ref.ts'
import t from '../../strings/intl.ts'
import BaseRepository, { baseTable, baseSchema } from './base.ts'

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
      .normalize('NFC')
      .toLowerCase()
      .regex(SLUG_PATTERN, t('errors.schema.slug.format'))
      .refine(slug => !z.uuid().safeParse(slug).success, t('errors.schema.slug.uuid'))
  ).openapi({ pattern: SLUG_PATTERN.source })
}

export const sluggerInsertSchema = {
  ...sluggerInputSchema,
  slug: (schema: z.ZodString) => sluggerInputSchema.slug(schema)
    .nullable()
    .transform(slug => slug ?? undefined)
}

class SluggerRepository<T extends SluggerTable> extends BaseRepository<T> {
  async create (
    values: InferInsertModel<T>
  ): Promise<InferSelectModel<T>> {
    const { title, slug } = values as { title: string, slug?: string | null }
    return await super.create({
      ...values,
      slug: slug ?? toSlug(title)
    })
  }

  async get (
    id: string,
    predicate: Predicate<T> = byRef
  ): Promise<InferSelectModel<T> | null> {
    return super.get(id, predicate)
  }

  async update (
    id: string,
    values: Partial<InferInsertModel<T>>,
    predicate: Predicate<T> = byRef
  ): Promise<InferSelectModel<T> | null> {
    return super.update(id, values, predicate)
  }

  async delete (
    id: string,
    predicate: Predicate<T> = byRef
  ): Promise<boolean> {
    return super.delete(id, predicate)
  }
}

export default SluggerRepository
