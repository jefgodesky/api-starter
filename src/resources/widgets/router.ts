import createRouter from '../../utils/routers/router.ts'
import listRoute from './list/route.ts'
import listHandler from './list/handler.ts'

const widgets = createRouter('widgets')
widgets.router.openapi(listRoute, listHandler)

export default widgets
