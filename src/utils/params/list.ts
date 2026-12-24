import { type SortField } from '../../types.ts'
import readPagination from '../pagination/read.ts'
import parseSort from './sort.ts'

export interface ListParams {
  offset: number
  limit: number,
  sort: SortField[]
}

const parseListParams = (
  c: { req: { url: string } }
): ListParams => {
  const url = new URL(c.req.url)
  const { offset, limit } = readPagination(url)
  const sort = parseSort(url)
  return { offset, limit, sort }
}

export default parseListParams
