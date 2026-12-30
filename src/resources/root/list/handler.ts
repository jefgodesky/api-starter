import { type APIRouteHandler, type RouterMeta } from '../../../types.ts'
import route from './route.ts'
import versionPath from '../../../utils/version/path.ts'
import createLinks from '../../../utils/headers/links.ts'

const createRootListHandler = (routers: RouterMeta[]): APIRouteHandler<typeof route> => {
  return c => {
    const directory: Record<string, string> = {}
    const links: string[] = []

    for (const { path, resource } of routers) {
      const abs = versionPath(path)
      links.push(abs)
      directory[resource] = abs
    }

    const data = links.map(url => ({ url, rel: 'service' }))
    c.header('Link', createLinks(...data), { append: true })
    return c.json(directory)
  }
}

export default createRootListHandler
