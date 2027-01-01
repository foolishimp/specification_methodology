import {createHash} from 'node:crypto'
import {publish} from '../../../code/observation/window.mjs'

export const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex')
export const grid=placements=>publish(placements,digest)
