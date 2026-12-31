import { z } from '@hono/zod-openapi'
import { type SortField } from '../../../types.ts'
import t from '../../strings/intl.ts'

const escapeRegExp = (
  str: string
): string => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const parseField = (field: string): SortField => field.startsWith('-')
  ? { key: field.slice(1), dir: 'desc' }
  : { key: field, dir: 'asc' }

const createSortQuerySchema = (
  fields: readonly string[]
) => {
  const options = fields.flatMap(field => [field, `-${field}`])
  const option = `(${options.map(escapeRegExp).join('|')})`
  const list = fields.map(field => `\`${field}\``).join(', ')

  return z.object({
    sort: z.string()
      .regex(new RegExp(`^${option}(,${option})*$`))
      .openapi({
        param: {
          name: 'sort',
          in: 'query',
          style: 'form',
          explode: false,
          description: t('docs.params.sort', { fields: list })
        },
        type: 'array',
        items: { type: 'string', enum: options }
      })
      .optional()
      .transform(sort => sort?.split(',').map(parseField) ?? [])
  })
}

export default createSortQuerySchema
