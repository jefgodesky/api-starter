import { createHash } from 'node:crypto'

const hash = (
  value: string
): string => createHash('sha256').update(value).digest('base64url')

export default hash
