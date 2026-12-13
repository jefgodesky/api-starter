import env from '../../env.ts'

const getDBURL = (
  params?: Record<string, string>
): string => {
  const { POSTGRES_PASSWORD: pwd, POSTGRES_USER: user, POSTGRES_DB: db, POSTGRES_HOST: host, POSTGRES_PORT: port } = env
  const base = `postgresql://${user}:${pwd}@${host}:${port}/${db}`
  if (!params) return base

  const clauses = Object.entries(params).map(([key, value]) => `${key}=${value}`)
  return `${base}?${clauses.join('&')}`
}

export default getDBURL
