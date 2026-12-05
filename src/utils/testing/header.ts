import { expect } from 'vitest'

const expectHeader = (
  res: Response,
  key: string,
  value?: string
): void => {
  if (value) {
    expect(res.headers.get(key)).toEqual(value)
  } else {
    expect(res.headers.has(key)).toBe(true)
  }
}

export default expectHeader
