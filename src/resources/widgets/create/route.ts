import { createRoute } from '@hono/zod-openapi'
import { StatusCodes } from 'http-status-codes'
import { documentConflict, documentValidationBodyError } from '../../../utils/docs/errors/index.ts'
import documentRequest from '../../../utils/docs/request.ts'
import documentResponse from '../../../utils/docs/response.ts'
import { insert, select } from '../schemas.ts'
import t from '../../../utils/strings/intl.ts'
import meta from '../meta.ts'

const route = createRoute({
  tags: meta.tags,
  method: 'post',
  path: '/',
  request: {
    body: documentRequest(t('docs.widgets.create.request.body'), insert, { required: true })
  },
  responses: {
    ...documentResponse(StatusCodes.OK, t('docs.widgets.create.200.main'), select),
    ...documentConflict('docs.widgets.create.409.main', meta.examples.root),
    ...documentValidationBodyError('docs.widgets.create.422.main', meta.examples.root)
  }
})

export default route
