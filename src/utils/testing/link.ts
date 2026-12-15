import { trimmedSplit } from '@revolutionarygamesco/common'

export interface LinkData {
  url: string,
  rel: string,
  params?: Record<string, string>
}

const parseLink = (link: string): LinkData[] => {
  return trimmedSplit(link, ',')
    .map(str => {
      const match = str.match(/^<(.*?)>; rel=['"]?(.*?)['"]?(;(.*?))?$/)
      if (!match || match.length < 4) return null
      const url = match[1]
      const rel = match[2]
      if (!match[4]) return { url, rel }

      const params: Record<string, string> = {}
      const pairs = match[4].split(';').map(str => str.trim())
      for (const pair of pairs) {
        const m = pair.match(/^(.*?)=['"]?(.*?)['"]?$/)
        if (!m || m.length < 3) continue
        params[m[1]] = m[2]
      }

      return { url, rel, params }
    })
    .filter(data => data !== null)
}

export default parseLink
