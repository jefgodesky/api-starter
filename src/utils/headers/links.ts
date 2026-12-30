import createLink from './link.ts'

const createLinks = (
  ...links: Array<Record<string, string>>
): string => {
  return links
    .map(link => {
      const { url, ...params } = link
      if (!url) return null
      return createLink(url, params)
    })
    .filter(link => link !== null)
    .join(', ')
}

export default createLinks
