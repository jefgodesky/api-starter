import slugify from 'slugify'
import { isUUID } from '@revolutionarygamesco/common'
import generateSlug from './gen.ts'

export const SLUG_LENGTH = 255
export const SLUG_PATTERN = /^[\p{L}\p{M}\p{N}]+(?:-+[\p{L}\p{M}\p{N}]+)*$/u

const toSlug = (orig: string): string => {
  const remove = /[^\p{L}\p{M}\p{N}\s-]/gu
  const slug = slugify(orig, { lower: true, remove })
    .slice(0, SLUG_LENGTH)
    .replace(/-+$/, '')

  if ([
    isUUID(slug),
    slug.length === 0
  ].some(test => test)) return generateSlug()
  return slug
}

export default toSlug
