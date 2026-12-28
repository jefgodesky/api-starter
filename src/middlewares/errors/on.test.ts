import { describe, it, expect } from 'vitest'
import { StatusCodes } from 'http-status-codes'
import { ProblemContentType } from './on.ts'
import createTestAPI from '../../utils/testing/api.ts'
import versionPath from '../../utils/version/path.ts'
import t from '../../utils/strings/intl.ts'
import expectHeader from '../../utils/testing/header.ts'

describe('onError', () => {
  const errorPath = versionPath('/error')
  const data = { context: { req: { path: errorPath } } }
  const runError = async (msg: string) => {
    const { api, logs } = createTestAPI()
    api.get('/error', () => {
      throw new Error(msg)
    })

    const res = await api.request(errorPath)
    return { res, logs }
  }

  it('handles specific errors', async () => {
    const { res } = await runError('forbidden')
    const { title, detail, instance } = await res.json()

    expect(res.status).toBe(StatusCodes.FORBIDDEN)
    expectHeader(res, 'Content-Type', ProblemContentType)
    expect(title).toBe(t('errors.http.forbidden.title', data).trim())
    expect(detail).toBe(t('errors.http.forbidden.detail', data).trim())
    expect(instance).toBe(errorPath)
  })

  it('handles conflict errors', async () => {
    const { res } = await runError('conflict')
    expect(res.status).toBe(StatusCodes.CONFLICT)
  })

  it('maps unknown to internal server errors', async () => {
    const { res } = await runError('WTF is this?')
    const { title, detail, instance } = await res.json()

    expect(res.status).toBe(StatusCodes.INTERNAL_SERVER_ERROR)
    expectHeader(res, 'Content-Type', ProblemContentType)
    expect(title).toBe(t('errors.http.other.title', data).trim())
    expect(detail).toBe(t('errors.http.other.detail', data).trim())
    expect(instance).toBe(errorPath)
  })

  it('logs unknown errors', async () => {
    const msg = 'WTF is this?'
    const { logs } = await runError(msg)
    const [record] = logs.at('error')
    expect(logs.records).toHaveLength(1)
    expect(record.error?.message).toBe(msg)
  })

  it('doesn’t log expected “errors“', async () => {
    const { logs } = await runError('forbidden')
    expect(logs.at('error')).toHaveLength(0)
  })
})
