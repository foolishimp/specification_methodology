// Application binding only. Replay itself has no installed runner or default.
import type {Choice,Plan,Run} from './contract.ts'
import {legacy,current} from './runner.ts'
import * as replay from './replay.ts'

export type {Run} from './contract.ts'
export {difference,fork} from './replay.ts'

export function create(plan:Plan,runner=current){
  return replay.create(plan,runner)
}
export function append(run:Run,choice:Choice,installed=[legacy,current]){
  return replay.append(run,choice,installed)
}
export function restore(data:unknown,plan:Plan,installed=[legacy,current]){
  return replay.restore(data,plan,installed)
}
