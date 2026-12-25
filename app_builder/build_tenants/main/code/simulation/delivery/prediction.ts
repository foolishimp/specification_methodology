import {compareVisibility,type VisibilityRule} from '../visibility.ts'
import type {project} from './run.ts'

// Only the active role's current projection, never a saved trial or comparison track.
export function prediction(view:Pick<ReturnType<typeof project>,'events'|'now'>,rule:VisibilityRule){
  const reports=view.events.filter(e=>e.kind!=='acceptance').map(({kind,time,known,source})=>
    ({kind:kind==='transfer'?'event':'record',time,known,source}))
  return compareVisibility({format:'visibility/1',now:view.now,rule,reports})
}
