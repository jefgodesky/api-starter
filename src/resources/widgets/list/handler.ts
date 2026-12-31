import { StatusCodes } from 'http-status-codes'
import { type APIRouteHandler } from '../../../types.ts'
import route from './route.ts'
import WidgetRepository from '../db/repository.ts'
import addPaginationHeader from '../../../utils/pagination/header.ts'

const handler: APIRouteHandler<typeof route> = async (c) => {
  const { i: offset, n: limit, sort } = c.req.valid('query')
  const records = await new WidgetRepository().list({ offset, limit, sort })
  addPaginationHeader(c, { offset, limit, total: records.total })
  return c.json(records, StatusCodes.OK)
}

export default handler
