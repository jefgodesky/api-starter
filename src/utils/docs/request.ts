import { z } from '@hono/zod-openapi'

export type RequestDocumentation<
  S extends z.ZodType,
  M extends string
> = {
  description: string
  required: boolean
  content: {
    [K in M]: { schema: S }
  }
}

const documentRequest = <
  S extends z.ZodType,
  M extends string = 'application/json'
>(
  description: string,
  schema: S,
  options: {
    mimeType?: M,
    required?: boolean
  } = {}
): RequestDocumentation<S, M> => {
  const mime = (options.mimeType ?? 'application/json') as M
  const required = options.required ?? false
  return {
    description,
    required,
    content: {
      [mime]: { schema }
    } as RequestDocumentation<S, M>['content']
  }
}

export default documentRequest
