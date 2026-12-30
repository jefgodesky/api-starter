import { type APIRouteHandler } from '../../../types.ts'
import { StatusCodes } from 'http-status-codes'
import route from './route.ts'
import WidgetRepository from '../db/repository.ts'

const handler: APIRouteHandler<typeof route> = async (c) => {
  const record = await new WidgetRepository().create(c.req.valid('json'))
  return c.json(record, StatusCodes.OK)
}

export default handler
