const corsConfig = {
  origin: '*',
  exposeHeaders: ['ETag', 'Link', 'Location', 'X-Request-Id'],
  maxAge: 7200
}

export default corsConfig
