const makeIntegrationRequest = async (
  path: string,
  headers?: HeadersInit
) => {
  return await fetch(`http://nginx${path}`, { headers })
}

export default makeIntegrationRequest
