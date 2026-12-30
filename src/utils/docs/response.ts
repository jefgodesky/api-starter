import { z } from '@hono/zod-openapi'
import { type StatusCode } from 'hono/utils/http-status'

type Literal<C extends number> = `${C}` extends `${infer N extends number}` ? N : never

export type ResponseDocumentation<
  C extends StatusCode,
  S extends z.ZodType | undefined = undefined,
  M extends string = 'application/json',
  H extends z.ZodType | undefined = undefined
> = {
  [K in Literal<C>]: { description: string }
  & (S extends z.ZodType ? { content: { [K in M]: { schema: S, example?: unknown } } } : {})
  & (H extends z.ZodType ? { headers: H } : {})
}

const documentResponse = <
  C extends StatusCode,
  S extends z.ZodType | undefined = undefined,
  M extends string = 'application/json',
  H extends z.ZodType | undefined = undefined
>(
  status: C,
  description: string,
  schema?: S,
  options: {
    headers?: H,
    mimeType?: M,
    example?: unknown
  } = {}
): ResponseDocumentation<C, S, M, H> => {
  const { headers, mimeType, example } = options
  const mime = mimeType ?? 'application/json'
  return {
    [status]: {
      description,
      ...(schema === undefined
        ? {}
        : {
            content: { [mime]: example === undefined ? { schema } : { schema, example } }
          }),
      ...(headers === undefined ? {} : { headers })
    }
  } as ResponseDocumentation<C, S, M, H>
}

export default documentResponse
