import createRouter from '../../utils/routers/router.ts'
import meta from './meta.ts'

import createRoute from './create/route.ts'
import listRoute from './list/route.ts'
import getRoute from './get/route.ts'
import updateRoute from './update/route.ts'
import deleteRoute from './delete/route.ts'

import createHandler from './create/handler.ts'
import listHandler from './list/handler.ts'
import getHandler from './get/handler.ts'
import updateHandler from './update/handler.ts'
import deleteHandler from './delete/handler.ts'

const widgets = createRouter(meta.name)
widgets.router.openapi(createRoute, createHandler)
widgets.router.openapi(listRoute, listHandler)
widgets.router.openapi(getRoute, getHandler)
widgets.router.openapi(updateRoute, updateHandler)
widgets.router.openapi(deleteRoute, deleteHandler)

export default widgets
