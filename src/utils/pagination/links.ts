import { addParams, removeParams } from '@revolutionarygamesco/common'
import { type PageLimits } from './calc.ts'
import createLinks from '../headers/links.ts'
import env from '../../env.ts'

const getPaginationLinks = (
  base: URL,
  limits: PageLimits,
  pageSize: number = env.DEFAULT_PAGE_SIZE
): string => {
  const clean = removeParams(base, ['i', 'n'])
  return createLinks(...Object.entries(limits).map(([rel, offset]: [string, number]) => {
    const params = new URLSearchParams()
    if (offset > 0) params.set('i', offset.toString())
    if (pageSize !== env.DEFAULT_PAGE_SIZE) params.set('n', pageSize.toString())
    return { url: addParams(clean, params).toString(), rel }
  }))
}

export default getPaginationLinks
