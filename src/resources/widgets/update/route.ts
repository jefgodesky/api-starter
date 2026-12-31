import { createRoute } from '@hono/zod-openapi'
import { StatusCodes } from 'http-status-codes'
import { documentNotFound, documentConflict, documentValidationBodyError } from '../../../utils/docs/errors/index.ts'
import documentResponse from '../../../utils/docs/response.ts'
import documentRequest from '../../../utils/docs/request.ts'
import createRefPathSchema from '../../../utils/docs/params/ref.ts'
import { select, update } from '../schemas.ts'
import t from '../../../utils/strings/intl.ts'
import meta from '../meta.ts'

const route = createRoute({
  tags: meta.tags,
  method: 'patch',
  path: '/{ref}',
  request: {
    params: createRefPathSchema(),
    body: documentRequest(t('docs.widgets.update.request.body'), update, { required: true })
  },
  responses: {
    ...documentResponse(StatusCodes.OK, t('docs.widgets.update.200.main'), select),
    ...documentNotFound('docs.widgets.update.404.main', meta.examples.single, meta.type),
    ...documentConflict('docs.widgets.update.409.main', meta.examples.single),
    ...documentValidationBodyError('docs.widgets.update.422.main', meta.examples.single)
  }
})

export default route
