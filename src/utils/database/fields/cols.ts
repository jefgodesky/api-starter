import { type Fields } from '../../../types.ts'

type Columns<F extends Fields> = { [K in keyof F]: F[K]['column'] }

const toColumns = <F extends Fields>(fields: F): Columns<F> =>
  Object.fromEntries(
    Object.entries(fields).map(([key, { column }]) => [key, column])
  ) as Columns<F>

export default toColumns
