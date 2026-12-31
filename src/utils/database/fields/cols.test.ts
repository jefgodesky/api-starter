import { describe, it, expect } from 'vitest'
import baseFields from '../repositories/base/fields.ts'
import toColumns from './cols.ts'

describe('toColumns', () => {
  it('returns the column for each field', () => {
    expect(toColumns(baseFields)).toEqual({
      id: baseFields.id.column,
      created: baseFields.created.column,
      updated: baseFields.updated.column
    })
  })
})
