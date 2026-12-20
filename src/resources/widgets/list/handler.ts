import { type APIRouteHandler } from '../../../types.ts'
import readPagination from '../../../utils/pagination/read.ts'
import parseSort from '../../../utils/params/sort.ts'
import route from './route.ts'
import WidgetRepository from '../db/repository.ts'

const handler: APIRouteHandler<typeof route> = async (c) => {
  const url = new URL(c.req.url)
  const pagination = readPagination(url)
  const sort = parseSort(url)
  const records = await new WidgetRepository().list({ ...pagination, sort })
  return c.json(records)
}

export default handler
