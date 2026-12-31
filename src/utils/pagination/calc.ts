import { clamp } from '@revolutionarygamesco/common'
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
  const last = getPageStart(Math.max(total - 1, 0))
  const prev = clamp(base - size, 0, last - size)
  const next = base + size

  const limits: PageLimits = { first: 0, last }
  if (offset > 0) limits.prev = prev
  if (next <= last) limits.next = next
  return limits
}

export default calculatePages
