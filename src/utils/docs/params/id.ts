import { z } from '@hono/zod-openapi'
import t from '../../strings/intl.ts'

const createIdPathSchema = () => {
  return z.object({
    id: z.uuid().openapi({
      param: {
        name: 'id',
        in: 'path',
        required: true
      },
      required: ['id'],
      description: t('docs.base.id.desc'),
      example: t('docs.base.id.example')
    })
  })
}

export default createIdPathSchema
