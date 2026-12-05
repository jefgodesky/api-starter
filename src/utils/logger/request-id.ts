const getRequestId = (
  req: Request
): string => req.headers.get('X-Request-Id') || crypto.randomUUID()

export default getRequestId
