import { z } from '@hono/zod-openapi'
import t from '../strings/intl.ts'

const createPageSchema = <S extends z.ZodType>(record: S) => z.object({
  records: z.array(record).describe(t('docs.schemas.page.records')),
  total: z.int().min(0).describe(t('docs.schemas.page.total'))
})

export default createPageSchema
