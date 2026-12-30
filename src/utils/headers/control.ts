export interface CachePolicy {
  maxAge: number
  staleWhileRevalidate?: number
  staleIfError?: number
}

const toCacheControl = (
  policy: CachePolicy,
  authenticated: boolean
): string => {
  const directives = [
    authenticated ? 'private' : 'public',
    `max-age=${policy.maxAge}`
  ]

  const { staleWhileRevalidate, staleIfError } = policy
  if (staleWhileRevalidate) directives.push(`stale-while-revalidate=${policy.staleWhileRevalidate}`)
  if (staleIfError) directives.push(`stale-if-error=${policy.staleIfError}`)

  return directives.join(', ')
}

export default toCacheControl
