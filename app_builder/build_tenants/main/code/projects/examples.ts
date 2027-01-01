// T-001 · Only the current pair appears on the shelf. Saved projects may
// still refer to either of the original library publications independently.
import {publications} from './starters/files.mjs'
import {Model} from './model.ts'

export const examples=Model.array().parse(publications.current)
export const retired=Model.array().parse(publications.previous)
