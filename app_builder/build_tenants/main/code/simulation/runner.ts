import type {Runner} from './contract.ts'
import {diagnose} from './diagnostics.ts'
import {next} from './queue.ts'
import pins from './pins.json' with {type:'json'}

export type {Choice} from './contract.ts'
export {inspect} from './state.ts'
export const legacy:Runner={implementation:pins[0],next}
export const current:Runner={implementation:pins[1],next,diagnose}
