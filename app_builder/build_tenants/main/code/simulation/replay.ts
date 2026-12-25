import {Plan,Run,Choice,Event,type Runner} from './contract.ts'

const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b)
// Branches share objects with their parent. Freeze the validated records
// at creation so a caller cannot rewrite the parent through a branch.
function freeze(run:Run):Run{
  Object.freeze(run.plan.sources)
  Object.freeze(run.plan.capacity)
  Object.freeze(run.plan)
  Object.freeze(run.implementation)
  Object.freeze(run.events)
  return Object.freeze(run)
}
function resolve(run:Run,installed:readonly Runner[]){
  const matches=installed.filter(r=>r.implementation.id===run.implementation.id)
  if(matches.length!==1||matches[0].implementation.digest!==run.implementation.digest||typeof matches[0].next!=='function')
    throw Error('Exact simulation implementation unavailable. Keep the original file.')
  return matches[0]
}

export function create(plan:Plan,runner:Runner):Run{
  const implementation=Run.shape.implementation.parse(runner.implementation)
  if(implementation.id!==runner.implementation.id||typeof runner.next!=='function')
    throw Error('Invalid simulation implementation.')
  return freeze({format:'simulation/1',implementation,plan:Plan.parse(plan),events:[]})
}
// Append and fork take verified prefixes. Restore is the entry for imported data.
export function append(run:Run,choice:Choice,installed:readonly Runner[]):Run{
  const tick=run.events.length+1
  if(tick>run.plan.bound)throw Error('Simulation event limit reached.')
  const event=Event.parse(resolve(run,installed).next(run,Choice.parse(choice)))
  if(event.tick!==tick||event.cause>=tick||event.choice!==choice)
    throw Error('Inconsistent simulation transition at tick '+tick)
  return freeze({...run,events:[...run.events,Object.freeze(event)]})
}
export function fork(run:Run,at:number):Run{
  if(!Number.isInteger(at)||at<0||at>run.events.length)throw Error('Unknown fork point')
  return freeze({...run,events:run.events.slice(0,at)})
}

// Only a validated data record can cross a restart. Recompute and compare
// each step, never execute a saved command or replace a missing implementation.
export function restore(data:unknown,plan:Plan,installed:readonly Runner[]):Run{
  const saved=Run.parse(data)
  if(!same(saved.plan,Plan.parse(plan)))throw Error('A different plan is required.')
  let run=create(plan,resolve(saved,installed))
  for(const event of saved.events){
    run=append(run,event.choice,installed)
    if(!same(event,run.events.at(-1)))throw Error('History differs at tick '+event.tick)
  }
  return run
}
export function difference(left:Run,right:Run){
  if(!same(left.plan,right.plan))return 0
  for(let i=0;i<Math.max(left.events.length,right.events.length);i++)
    if(!same(left.events[i],right.events[i]))return i+1
  return null
}
