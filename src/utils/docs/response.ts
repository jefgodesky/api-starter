import { z } from '@hono/zod-openapi'
import { type StatusCode } from 'hono/utils/http-status'

export type ResponseDocumentation<
  S extends z.ZodType | undefined = undefined,
  H extends z.ZodType | undefined = undefined
> = Record<StatusCode, {
  description: string
} & (S extends z.ZodType ? { content: { [mime: string]: { schema: S, example?: unknown } } } : {})
  & (H extends z.ZodType ? { headers: H } : {})>

const documentResponse = <
  S extends z.ZodType | undefined = undefined,
  H extends z.ZodType | undefined = undefined
>(
  status: number,
  description: string,
  schema?: S,
  options: {
    headers?: H,
    mimeType?: string,
    example?: unknown
  } = {}
): ResponseDocumentation<S, H> => {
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
  } as ResponseDocumentation<S, H>
}

export default documentResponse
