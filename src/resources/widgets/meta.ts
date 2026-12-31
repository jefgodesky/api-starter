import t from '../../utils/strings/intl.ts'

const singCap = 'Widget'
const plCap = `${singCap}s`
const singLower = singCap.toLowerCase()
const plLower = plCap.toLowerCase()

const meta = {
  name: plLower,
  type: { cap: singCap, lower: singLower },
  tags: [t(`docs.${plLower}.name`)],
  examples: {
    root: plLower,
    single: `${plLower}/example`,
    nowhere: `${plLower}/nowhere`
  }
}

export default meta
