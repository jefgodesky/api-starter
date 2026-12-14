import { type APIRouteHandler } from '../../../types.ts'
import route from './route.ts'
import table from '../db.ts'
import db from '../../../db.ts'

const handler: APIRouteHandler<typeof route> = async (c) => {
  const records = await db.select().from(table)
  return c.json(records)
}

export default handler
