// An explicit, local copy between the two checked implementations of queue/1.
// The caller can select an installed identity. No imported rules are executed.
import type {Plan,Run} from './contract.ts'
import {fork,restore} from './history.ts'
import {openRun,save,selected} from './player.ts'
import {current,legacy} from './runner.ts'

type Pin=Run['implementation']
const same=(a:Pin,b:Pin)=>a.id===b.id&&a.digest===b.digest
function installed(pin:Pin){
  const matches=[legacy,current].filter(r=>r.implementation.id===pin.id)
  if(matches.length!==1||!same(matches[0].implementation,pin))throw Error('Unavailable runner revision.')
  return matches[0]
}

// Declared consumers in this scenario. Both the scheduler and the display
// read capacity from the plan. History relies on the scheduler for replay.
const consumers:Record<string,string[]>={
  'Builder binding':['queue/1'],
  'queue/1':['Queue runner','Capacity display'],
  'Queue runner':['Run history'],
  'Run history':['Saved trial']
}
function paths(name:string):string[][]{
  return consumers[name]?.flatMap(next=>paths(next).map(tail=>[name,...tail]))??[[name]]
}

export function change(from:Pin,unit:string){
  const next=installed(from)===legacy?current:legacy
  const refusal=unit==='concurrent slots'?null:unit==='starts/hour'?
    'A rate needs a time window, a clock mapping and new scheduling rules. Review the plan first.':
    'Unknown capacity unit. Review the plan first.'
  return {target:{...next.implementation},refusal,paths:paths(refusal?'Builder binding':'Queue runner')}
}

export function copyRun(file:string,plan:Plan,target:Pin,unit:string){
  const source=openRun(file,plan)
  const proposal=change(source.original.implementation,unit)
  if(proposal.refusal)throw Error(proposal.refusal)
  if(!same(proposal.target,target))throw Error('Select the other installed runner revision.')
  const runner=installed(target)
  // Recompute every event under the target, including any recorded suffix
  // beyond the current cursor. A single disagreement rejects the whole copy.
  const replay=(run:Run)=>restore({...run,implementation:runner.implementation},plan,[runner])
  const original=replay(source.original)
  const branch=source.branch&&{at:source.branch.at,run:replay(source.branch.run)}
  return openRun(save({...source,original,branch}),plan)
}

export function diagnostic(player:Parameters<typeof selected>[0]){
  const run=selected(player)
  return installed(run.implementation).diagnose?.(fork(run,player.cursor))
}
