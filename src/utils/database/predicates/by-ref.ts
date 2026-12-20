import { z } from '@hono/zod-openapi'
import { type SQL } from 'drizzle-orm'
import { type PgColumn } from 'drizzle-orm/pg-core/index'
import byID from './by-id.ts'
import bySlug from './by-slug.ts'

const byRef = <T extends { id: PgColumn, slug: PgColumn }> (
  table: T,
  ref: string
): SQL =>
  z.uuid().safeParse(ref).success
    ? byID(table, ref)
    : bySlug(table, ref)

export default byRef
