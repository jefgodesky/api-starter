import { addParams } from '@revolutionarygamesco/common'
import { type PageLimits } from './calc.ts'
import createLinks from '../headers/links.ts'
import env from '../../env.ts'

const getPaginationLinks = (
  base: URL,
  limits: PageLimits,
  pageSize: number = env.DEFAULT_PAGE_SIZE
): string => {
  const add: Record<string, string> = {}
  if (pageSize !== env.DEFAULT_PAGE_SIZE) add.n = pageSize.toString()

  const first = addParams(base, new URLSearchParams(add))
  const prev = limits.prev ? addParams(base, new URLSearchParams({ i: limits.prev.toString(), ...add })) : null
  const next = limits.next ? addParams(base, new URLSearchParams({ i: limits.next.toString(), ...add })) : null
  const last = addParams(base, new URLSearchParams({ i: limits.last.toString(), ...add }))

  const links = [
    { url: first, rel: 'first' },
    { url: prev, rel: 'prev' },
    { url: next, rel: 'next' },
    { url: last, rel: 'last' }
  ].flatMap(({ url, rel }) => url ? [{ url: url.toString(), rel }] : [])

  return createLinks(...links)
}

export default getPaginationLinks
