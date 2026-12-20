import { eq, type SQL } from 'drizzle-orm'
import { type PgColumn } from 'drizzle-orm/pg-core/index'

const bySlug = <T extends { slug: PgColumn }> (
  table: T,
  slug: string
): SQL => eq(table.slug, slug)

export default bySlug
