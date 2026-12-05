import versionPath from '../version/path.ts'

const getCacheBustedURL = (
  path: string = '/',
  query?: Map<string, string>
): string => {
  const map = new Map(query)
  const params = new URLSearchParams([...map])
  params.set('randomized', crypto.randomUUID())
  return `http://nginx${versionPath(path)}?${params.toString()}`
}

export default getCacheBustedURL
