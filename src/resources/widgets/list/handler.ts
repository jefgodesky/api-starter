import { type APIRouteHandler } from '../../../types.ts'
import parseListParams from '../../../utils/params/list.ts'
import route from './route.ts'
import WidgetRepository from '../db/repository.ts'

const handler: APIRouteHandler<typeof route> = async (c) => {
  const { offset, limit, sort } = parseListParams(c)
  const records = await new WidgetRepository().list({ offset, limit, sort })
  return c.json(records)
}

export default handler
