import { z } from '@hono/zod-openapi'
import { type ContentfulStatusCode } from 'hono/utils/http-status'

export type ResponseDocumentation<
  S extends z.ZodType,
  H extends z.ZodType | undefined = undefined
> = Record<ContentfulStatusCode, {
  description: string
  content: {
    [mime: string]: { schema: S, example?: unknown }
  }
} & (H extends z.ZodType ? { headers: H } : {})>

const documentResponse = <
  S extends z.ZodType,
  H extends z.ZodType | undefined = undefined
>(
  status: number,
  description: string,
  schema: S,
  options: {
    headers?: H,
    mimeType?: string,
    example?: unknown
  } = {}
): ResponseDocumentation<S, H> => {
  const { headers, mimeType, example } = options
  const mime = mimeType ?? 'application/json'
  return {
    [status as ContentfulStatusCode]: {
      description,
      content: {
        [mime]: example === undefined ? { schema } : { schema, example }
      },
      ...(headers === undefined ? {} : { headers })
    }
  } as ResponseDocumentation<S, H>
}

export default documentResponse
