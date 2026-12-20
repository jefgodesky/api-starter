import { and, eq, inArray, gt, gte, lt, lte, between, type SQL } from 'drizzle-orm'
import { type PgColumn } from 'drizzle-orm/pg-core/index'

export interface NumericCondition<V> {
  eq: V
  in: V[]
  gt: V
  gte: V
  lt: V
  lte: V
  between: [V, V]
}

const filterNumeric = <V> (
  column: PgColumn
) => (
  {
    eq: exact,
    in: arr,
    gt: above,
    gte: atLeast,
    lt: below,
    lte: atMost,
    between: span
  }: Partial<NumericCondition<V>> = {}
): SQL | undefined => and(
  exact === undefined ? undefined : eq(column, exact),
  arr === undefined ? undefined : inArray(column, arr),
  above === undefined ? undefined : gt(column, above),
  atLeast === undefined ? undefined : gte(column, atLeast),
  below === undefined ? undefined : lt(column, below),
  atMost === undefined ? undefined : lte(column, atMost),
  span === undefined ? undefined : between(column, span[0], span[1])
)

export default filterNumeric
