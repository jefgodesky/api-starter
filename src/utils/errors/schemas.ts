import { z } from '@hono/zod-openapi'
import { IssueSchema } from './validation/schemas.ts'
import t from '../strings/intl.ts'

export const ErrorSchema = z.object({
  title: z.string().describe(t('docs.schemas.errors.title')),
  status: z.number().int()
    .min(100, t('errors.http.status.min'))
    .max(599, t('errors.http.status.max'))
    .describe(t('docs.schemas.errors.status')),
  detail: z.string().describe(t('docs.schemas.errors.detail')),
  instance: z.string().optional().describe(t('docs.schemas.errors.instance')),
}).openapi('Error')
export type ErrorResponse = z.infer<typeof ErrorSchema>

export const ValidationErrorSchema = ErrorSchema.extend({
  issues: IssueSchema.array().min(1).optional().describe(t('docs.schemas.errors.issues'))
}).openapi('ValidationError')
export type ValidationErrorResponse = z.infer<typeof ValidationErrorSchema>
