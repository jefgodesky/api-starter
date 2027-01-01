import cryptoRandomString from 'crypto-random-string'

const generateSlug = (): string => cryptoRandomString({ length: 10, type: 'alphanumeric' }).toLowerCase()

export default generateSlug
