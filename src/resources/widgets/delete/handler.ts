import { type APIRouteHandler } from '../../../types.ts'
import { StatusCodes } from 'http-status-codes'
import route from './route.ts'
import createError from '../../../utils/errors/create.ts'
import WidgetRepository from '../db/repository.ts'
import meta from '../meta.ts'

const handler: APIRouteHandler<typeof route> = async (c) => {
  const { ref } = c.req.valid('param')
  const check = await new WidgetRepository().delete(ref)
  if (!check) throw createError('notFound', { type: meta.type })
  return c.body(null, StatusCodes.NO_CONTENT)
}

export default handler
