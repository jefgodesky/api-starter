import { z } from '@hono/zod-openapi'
import t from '../../../utils/strings/intl.ts'

const createRefPathSchema = () => z.object({
  ref: z.union([
    z.uuid().openapi({
      description: t('docs.base.id.desc'),
      example: t('docs.base.id.example')
    }),
    z.string().min(1).max(255).normalize('NFC').toLowerCase().openapi({
      description: t('docs.base.slug.desc'),
      example: t('docs.base.slug.example')
    })
  ]).openapi({
    param: { name: 'ref', in: 'path', required: true },
    description: t('docs.params.ref')
  })
})

export default createRefPathSchema
