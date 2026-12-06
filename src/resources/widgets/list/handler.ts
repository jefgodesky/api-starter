import { type APIRouteHandler } from '../../../types.ts'
import route from './route.ts'

const handler: APIRouteHandler<typeof route> = c => {
  return c.json([])
}

export default handler
