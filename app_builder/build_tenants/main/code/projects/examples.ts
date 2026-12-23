// T-001 · Only the current pair appears on the shelf. Saved projects may
// still refer to either of the original library publications independently.
import current from '../../../../examples/stdo/models.json' with {type:'json'}
import previous from '../../../../examples/stdo/rev-1/models.json' with {type:'json'}
import {Model} from './model.ts'

export const examples=Model.array().parse(current)
export const retired=Model.array().parse(previous)
