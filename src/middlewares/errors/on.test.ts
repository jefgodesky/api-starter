import { describe, it, expect } from 'vitest'
import { HTTPException } from 'hono/http-exception'
import { validator } from 'hono/validator'
import { StatusCodes } from 'http-status-codes'
import createError from '../../utils/errors/create.ts'
import { ProblemContentType } from './on.ts'
import createTestAPI from '../../utils/testing/api.ts'
import versionPath from '../../utils/version/path.ts'
import t from '../../utils/strings/intl.ts'
import expectHeader from '../../utils/testing/header.ts'

describe('onError', () => {
  const errorPath = versionPath('/error')
  const data = { context: { req: { path: errorPath } } }
  const runError = async (err: Error) => {
    const { api, logs } = createTestAPI()
    api.get('/error', () => { throw err })
    const res = await api.request(errorPath)
    return { res, logs }
  }

  it('handles specific errors', async () => {
    const { res } = await runError(createError('forbidden'))
    const { title, detail, instance } = await res.json()

    expect(res.status).toBe(StatusCodes.FORBIDDEN)
    expectHeader(res, 'Content-Type', ProblemContentType)
    expect(title).toBe(t('errors.http.forbidden.title', data).trim())
    expect(detail).toBe(t('errors.http.forbidden.detail', data).trim())
    expect(instance).toBe(errorPath)
  })

  it('handles conflict errors', async () => {
    const { res } = await runError(Object.assign(new Error('Query failed'), { cause: { code: '23505' } }))
    expect(res.status).toBe(StatusCodes.CONFLICT)
  })

  it('handles bad JSON', async () => {
    const { api } = createTestAPI()
    api.post('/error', validator('json', value => value), c => c.json({}))
    const res = await api.request(errorPath, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{ nope'
    })

    const { title, detail, instance } = await res.json()
    expect(res.status).toBe(StatusCodes.BAD_REQUEST)
    expect(title).toBe('Bad Request')
    expect(detail).toBe(t('errors.http.badRequest.detail'))
    expect(instance).toBe(errorPath)
  })

  it('turns unknown errors into 500', async () => {
    const { res } = await runError(new Error('WTF is this?'))
    const { title, detail, instance } = await res.json()

    expect(res.status).toBe(StatusCodes.INTERNAL_SERVER_ERROR)
    expectHeader(res, 'Content-Type', ProblemContentType)
    expect(title).toBe(t('errors.http.other.title', data).trim())
    expect(detail).toBe(t('errors.http.other.detail', data).trim())
    expect(instance).toBe(errorPath)
  })

  it('logs unknown errors', async () => {
    const msg = 'WTF is this?'
    const { logs } = await runError(new Error(msg))
    const [record] = logs.at('error')
    expect(logs.records).toHaveLength(1)
    expect(record.error?.message).toBe(msg)
  })

  it('doesn’t log expected “errors“', async () => {
    const { logs } = await runError(createError('forbidden'))
    expect(logs.at('error')).toHaveLength(0)
  })

  it('preserves headers', async () => {
    const challenge = 'Bearer realm="api"'
    const { res } = await runError(new HTTPException(StatusCodes.UNAUTHORIZED, {
      res: new Response('Nope', {
        headers: [
          ['WWW-Authenticate', challenge],
          ['Content-Type', 'text/plain'],
          ['Content-Length', '4'],
          ['Set-Cookie', 'a=1'],
          ['Set-Cookie', 'b=2']
        ]
      })
    }))

    const { title } = await res.json()
    expect(res.status).toBe(StatusCodes.UNAUTHORIZED)
    expect(title).toBe('Unauthorized')
    expectHeader(res, 'WWW-Authenticate', challenge)
    expectHeader(res, 'Content-Type', ProblemContentType)
    expectHeader(res, 'Link')
    expect(res.headers.get('Content-Length')).not.toBe('4')
    expect(res.headers.getSetCookie()).toEqual(['a=1', 'b=2'])
  })
})
