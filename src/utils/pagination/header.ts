import { type Context } from 'hono'
import calculatePages from './calc.ts'
import getPaginationLinks from './links.ts'
import env from '../../env.ts'

interface PaginationPos {
  offset: number
  limit: number
  total: number
}

const addPaginationLinks = (
  context: Context,
  { offset, limit, total }: PaginationPos
): void => {
  const { pathname, search } = new URL(context.req.url)
  const url = new URL(`${env.BASE_URL}${pathname}${search}`)
  const limits = calculatePages(offset, total, limit)
  context.header('Link', getPaginationLinks(url, limits, limit), { append: true })
}

export default addPaginationLinks
