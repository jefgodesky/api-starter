import { describe, it, expect, vi } from 'vitest'
import getPageSize from './size.ts'
import calculatePages from './calc.ts'

interface PageLimits {
  first: 0
  prev?: number
  next?: number
  last: number
}

vi.mock('./size.ts', () => ({
  default: vi.fn()
}))

describe('calculatePages', () => {
  it.each([
    [0, { first: 0, next: 10, last: 90 }],
    [10, { first: 0, prev: 0, next: 20, last: 90 }],
    [20, { first: 0, prev: 10, next: 30, last: 90 }],
    [30, { first: 0, prev: 20, next: 40, last: 90 }],
    [33, { first: 0, prev: 20, next: 40, last: 90 }],
    [40, { first: 0, prev: 30, next: 50, last: 90 }],
    [50, { first: 0, prev: 40, next: 60, last: 90 }],
    [60, { first: 0, prev: 50, next: 70, last: 90 }],
    [66, { first: 0, prev: 50, next: 70, last: 90 }],
    [70, { first: 0, prev: 60, next: 80, last: 90 }],
    [80, { first: 0, prev: 70, next: 90, last: 90 }],
    [90, { first: 0, prev: 80, last: 90 }],
    [92, { first: 0, prev: 80, last: 90 }],
  ] as Array<[number, PageLimits]>)('calculates page limits at offset %d', (offset, expected) => {
    vi.mocked(getPageSize).mockReturnValue(10)
    const actual = calculatePages(offset, 99)
    expect(actual).toEqual(expected)
  })

  it.each([
    ['when there are no records', 0, 0, { first: 0, last: 0 }],
    ['when there is exactly one full page', 0, 10, { first: 0, last: 0 }],
    ['when the last page is full', 0, 20, { first: 0, next: 10, last: 10 }],
    ['on a full last page', 10, 20, { first: 0, prev: 0, last: 10 }],
    ['with a weird offset', 5, 99, { first: 0, prev: 0, next: 10, last: 90 }],
    ['past the end', 200, 99, { first: 0, prev: 90, last: 90 }]
  ] as Array<[string, number, number, PageLimits]>)('calculates page limits %s', (_desc, offset, total, expected) => {
    vi.mocked(getPageSize).mockReturnValue(10)
    expect(calculatePages(offset, total)).toEqual(expected)
  })
})
