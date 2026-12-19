import { type APIRouteHandler } from '../../../types.ts'
import readPagination from '../../../utils/pagination/read.ts'
import route from './route.ts'
import WidgetRepository from '../db/repository.ts'

const handler: APIRouteHandler<typeof route> = async (c) => {
  const { offset, limit } = readPagination(new URL(c.req.url))
  const records = await new WidgetRepository().list(offset, limit)
  return c.json(records)
}

export default handler
