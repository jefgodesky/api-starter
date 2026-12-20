import { trimmedSplit } from '@revolutionarygamesco/common'
import { type SortField } from '../../types.ts'

const parseSort = (url: URL): SortField[] => {
  const sort = url.searchParams.get('sort')
  if (!sort) return []
  return trimmedSplit(sort, ',').map(str => {
    const dir = str.startsWith('-') ? 'desc' : 'asc'
    const key = dir === 'desc' ? str.substring(1) : str
    return { key, dir }
  })
}

export default parseSort
