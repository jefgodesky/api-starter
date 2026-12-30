import { type HTTPException } from 'hono/http-exception'
import { type Issue } from './schemas.ts'
import getErrorCause from '../cause.ts'

const getIssues = (err: HTTPException): Issue[] | null => {
  const { issues } = getErrorCause(err)
  return Array.isArray(issues) && issues.length > 0
    ? issues as Issue[]
    : null
}

export default getIssues
