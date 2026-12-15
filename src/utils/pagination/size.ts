import { clamp } from '@revolutionarygamesco/common'
import env from '../../env.ts'

const getPageSize = (
  requested?: number | null | undefined
): number => {
  const { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } = env
  if (requested === null || requested === undefined) return DEFAULT_PAGE_SIZE
  return clamp(requested, 1, MAX_PAGE_SIZE)
}

export default getPageSize
