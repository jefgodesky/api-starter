const createLink = (
  url: string,
  params?: Record<string, string>
): string => {
  const head = `<${url}>`
  if (!params) return head

  const p = Object.entries(params)
    .map(([key, value]) => `${key}="${value}"`)
    .join('; ')

  return `${head}; ${p}`
}

export default createLink
