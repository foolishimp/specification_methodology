// A parameter choice starts a new queue. It never alters the observed review,
// reuses an answer from the starting run or substitutes another implementation.
import {z} from 'zod'
import {builderPlan,sample} from './builder.ts'
import type {Plan} from './contract.ts'
import {Settings,setupPlan} from './parameters.ts'
import {create} from './history.ts'
import {current,legacy,inspect} from './runner.ts'
import {start,openRun,save,selected} from './player.ts'

type Player=ReturnType<typeof start>
const Trial=z.strictObject({format:z.literal('builder-trial/1'),settings:Settings,base:z.unknown(),trial:z.unknown()})
const settings=({capacity,bound}:Plan)=>({slots:capacity.value,bound})

export function trySetup(source:Player,input:unknown){
  const plan=setupPlan(input)
  const base=openRun(save(source),builderPlan(sample))
  const pin=base.original.implementation
  const runner=[current,legacy].find(r=>r.implementation.id===pin.id&&r.implementation.digest===pin.digest)
  if(!runner)throw Error('The starting runner is unavailable.')
  const trial={...start(plan),original:create(plan,runner)}
  return {base,trial}
}

export function saveTrial(trial:Player,base:Player|null){
  if(!base)return save(trial)
  return JSON.stringify({format:'builder-trial/1',settings:settings(trial.original.plan),
    base:JSON.parse(save(base)),trial:JSON.parse(save(trial))})
}

export function readTrial(raw:string,plan:Plan){
  if(raw.length>128000)throw Error('Trial too large')
  const data=JSON.parse(raw)
  if(data?.format==='play/1')return {base:null,trial:openRun(raw,plan)}
  const file=Trial.parse(data)
  const base=openRun(JSON.stringify(file.base),plan)
  const trial=openRun(JSON.stringify(file.trial),setupPlan(file.settings))
  if(base.original.implementation.id!==trial.original.implementation.id)
    throw Error('This experiment needs the original runner.')
  return {base,trial}
}

// Compare observed prefixes only. A short timeline is not an observed choice.
export function compareSetup(base:Player,trial:Player){
  const runs=[selected(base),selected(trial)]
  const views=[base,trial].map((s,i)=>inspect(runs[i],s.cursor))
  const [a,b]=views
  const common=Math.min(a.tick,b.tick)
  let at:number|null=null
  for(let i=0;i<common;i++){
    if(JSON.stringify(runs[0].events[i])!==JSON.stringify(runs[1].events[i])){at=i+1;break}
  }
  const columns=views.map((v,i)=>({
    ...settings(runs[i].plan),tick:v.tick,status:v.status
  }))
  return {at,common,columns}
}
