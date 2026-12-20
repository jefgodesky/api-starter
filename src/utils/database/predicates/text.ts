import { type SQL } from 'drizzle-orm'
import { type PgColumn } from 'drizzle-orm/pg-core/index'
import { eq, inArray, and, ilike } from 'drizzle-orm/sqlite-core/expressions'
import escapeLike from '../escape-like.ts'

export interface TextCondition {
  eq: string
  in: string[]
  contains: string
  starts: string
  ends: string
}

const filterText = (
  column: PgColumn
) => (
  { eq: exact, in: arr, contains, starts, ends }: Partial<TextCondition> = {}
): SQL | undefined => and(
  exact === undefined ? undefined : eq(column, exact),
  arr === undefined ? undefined : inArray(column, arr),
  contains === undefined ? undefined : ilike(column, `%${escapeLike(contains)}%`),
  starts === undefined ? undefined : ilike(column, `${escapeLike(starts)}%`),
  ends === undefined ? undefined : ilike(column, `%${escapeLike(ends)}`)
)

export default filterText
