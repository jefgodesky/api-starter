import { parseIntOr, clamp } from '@revolutionarygamesco/common'
import env from '../../env.ts'

const readPagination = (
  url: URL
): { offset: number, limit: number } => {
  const d = env.DEFAULT_PAGE_SIZE
  const offset = parseIntOr(url.searchParams.get('i') ?? '0', 0)
  const limit = clamp(parseIntOr(url.searchParams.get('n') ?? d.toString(), d), 1, env.MAX_PAGE_SIZE)
  return { offset, limit }
}

export default readPagination
