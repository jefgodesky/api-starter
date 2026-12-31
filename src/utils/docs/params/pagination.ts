import { z, type OpenAPIHono } from '@hono/zod-openapi'
import getPageSize from '../../pagination/size.ts'
import t from '../../strings/intl.ts'
import env from '../../../env.ts'

const { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } = env

const queryInt = (min: number) => z.preprocess(
  v => typeof v === 'string' && v.trim() !== '' ? Number(v) : v,
  z.int().min(min)
)

export const PageOffsetSchema = queryInt(0)
  .openapi('PageOffset', {
    param: {
      name: 'i',
      in: 'query',
      description: t('docs.params.pagination.i')
    },
    default: 0,
    example: 0
  })
  .default(0)

export const PageSizeSchema = queryInt(1)
  .transform(n => getPageSize(n))
  .openapi('PageSize', {
    param: {
      name: 'n',
      in: 'query',
      description: t('docs.params.pagination.n', {
        def: DEFAULT_PAGE_SIZE.toString(),
        max: MAX_PAGE_SIZE.toString()
      })
    },
    default: DEFAULT_PAGE_SIZE,
    example: DEFAULT_PAGE_SIZE
  })
  .default(getPageSize(DEFAULT_PAGE_SIZE))

export const PaginationQuerySchema = z.object({
  i: PageOffsetSchema,
  n: PageSizeSchema
})

export const registerPaginationParams = (api: OpenAPIHono<any, any, any>): void => {
  api.openAPIRegistry.registerParameter('PageOffset', PageOffsetSchema)
  api.openAPIRegistry.registerParameter('PageSize', PageSizeSchema)
}

export default PaginationQuerySchema
