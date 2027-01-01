import { z } from '@hono/zod-openapi'
import { varchar } from 'drizzle-orm/pg-core'
import { SLUG_LENGTH, SLUG_PATTERN } from '../../../strings/slugs/to.ts'
import generateSlug from '../../../strings/slugs/gen.ts'
import t from '../../../strings/intl.ts'
import baseFields from '../base/fields.ts'
import field from '../../fields/field.ts'

const title = (schema: z.ZodString) =>
  schema.min(1).openapi({ description: t('docs.base.title.desc'), example: t('docs.base.title.example') })

const slug = (schema: z.ZodString) =>
  schema.min(1).openapi({ description: t('docs.base.slug.desc'), example: t('docs.base.slug.example') })

const slugInput = (schema: z.ZodString) => slug(
  schema
    .normalize('NFC')
    .toLowerCase()
    .regex(SLUG_PATTERN, t('errors.schema.slug.format'))
    .refine(slug => !z.uuid().safeParse(slug).success, t('errors.schema.slug.uuid'))
).openapi({ pattern: SLUG_PATTERN.source })

const sluggerFields = {
  ...baseFields,
  title: field({
    column: varchar({ length: 255 }).notNull(),
    output: (schema: z.ZodString) => schema
      .min(1)
      .openapi({ description: t('docs.base.title.desc'), example: t('docs.base.title.example') }),
    input: schema => title(schema.trim())
  }),
  slug: field({
    column: varchar({ length: SLUG_LENGTH }).notNull().unique().$defaultFn(generateSlug),
    output: slug,
    input: slugInput,
    create: schema => slugInput(schema)
      .nullable()
      .transform(slug => slug ?? undefined)
  })
}

export default sluggerFields
