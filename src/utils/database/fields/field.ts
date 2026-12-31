import { type z } from '@hono/zod-openapi'
import type { PgBuildColumn, PgColumnBuilder } from 'drizzle-orm/pg-core'
import type { GetZodType } from 'drizzle-orm/zod'

type RuleFor<C extends PgColumnBuilder> =
  (schema: GetZodType<PgBuildColumn<string, C>, undefined>) => z.ZodType

interface Definition<C, O, I, N> {
  column: C // How the database stores it
  output: O // How the API returns it
  input?: I // How clients can update it
  create?: N // How clients can create it
}

type CreateOr<C extends PgColumnBuilder, I, N> = RuleFor<C> extends N ? I : N

const createField = <
  C extends PgColumnBuilder,
  O extends RuleFor<C>,
  I extends RuleFor<C> | false = O,
  N extends RuleFor<C> = RuleFor<C>
>({ column, output, input, create }: Definition<C, O, I, N>) => {
  const resolved = input ?? output
  return { column, output, input: resolved, create: create ?? resolved } as
    Required<Definition<C, O, I, CreateOr<C, I, N>>>
}

export default createField
