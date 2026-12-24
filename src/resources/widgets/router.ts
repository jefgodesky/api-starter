import createRouter from '../../utils/routers/router.ts'

import createRoute from './create/route.ts'
import listRoute from './list/route.ts'

import createHandler from './create/handler.ts'
import listHandler from './list/handler.ts'

const widgets = createRouter('widgets')
widgets.router.openapi(createRoute, createHandler)
widgets.router.openapi(listRoute, listHandler)

export default widgets
