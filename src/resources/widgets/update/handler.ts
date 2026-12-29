import { type APIRouteHandler } from '../../../types.ts'
import { StatusCodes } from 'http-status-codes'
import route from './route.ts'
import createError from '../../../utils/errors/create.ts'
import WidgetRepository from '../db/repository.ts'

const handler: APIRouteHandler<typeof route> = async (c) => {
  const { ref } = c.req.valid('param')
  const record = await new WidgetRepository().update(ref, c.req.valid('json'))
  if (!record) throw createError('notFound', { context: c, Type: 'Widget', type: 'widget' })
  return c.json(record, StatusCodes.OK)
}

export default handler
