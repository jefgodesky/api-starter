const corsConfig = {
  origin: '*',
  allowMethods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowHeaders: ['Authorization', 'Content-Type', 'X-Request-Id'],
  exposeHeaders: ['ETag', 'Link', 'Location', 'X-Request-Id'],
  maxAge: 7200
}

export default corsConfig
