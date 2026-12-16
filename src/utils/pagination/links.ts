import { addParams } from '@revolutionarygamesco/common'
import { type PageLimits } from './calc.ts'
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

  return [
    `<${first.toString()}>; rel="first"`,
    prev ? `<${prev.toString()}>; rel="prev"` : null,
    next ? `<${next.toString()}>; rel="next"` : null,
    `<${last.toString()}>; rel="last"`
  ].filter(link => link !== prev).join(', ')
}

export default getPaginationLinks
