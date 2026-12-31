import { generateRandomString, LETTERS_LOWERCASE, DIGITS } from '@revolutionarygamesco/common'

const generateSlug = (): string => {
  return generateRandomString(10, [...LETTERS_LOWERCASE, ...DIGITS])
}

export default generateSlug
