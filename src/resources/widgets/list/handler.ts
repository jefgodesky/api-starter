import { type APIRouteHandler } from '../../../types.ts'
import route from './route.ts'
import WidgetRepository from '../db/repository.ts'

const handler: APIRouteHandler<typeof route> = async (c) => {
  const { i: offset, n: limit, sort } = c.req.valid('query')
  const records = await new WidgetRepository().list({ offset, limit, sort })
  return c.json(records)
}

export default handler
