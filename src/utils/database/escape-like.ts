const escapeLike = (
  str: string
): string => str.replace(/[\\%_]/g, '\\$&')

export default escapeLike
