import getPageSize from './size.ts'

export interface PageLimits {
  first: 0
  prev?: number
  next?: number
  last: number
}

const calculatePages = (
  offset: number,
  total: number,
  pageSize?: number
): PageLimits => {
  const size = getPageSize(pageSize)
  const getPageStart = (index: number): number => Math.floor(index / size) * size

  const base = getPageStart(offset)
  const prev = base - size
  const next = base + size
  const last = getPageStart(total)

  const limits: PageLimits = { first: 0, last }
  if (offset > 0) limits.prev = prev
  if (next <= last) limits.next = next
  return limits
}

export default calculatePages
