import {z} from 'zod'
import {projectStep,type Seed} from '../03-calculus/projects.ts'
import {execute} from '../03-calculus/calculus.ts'
import {Recipe,Grant,Outcome} from '../03-calculus/language.ts'
import {transition} from '../../../code/projects/host.ts'
import {Project} from '../../../code/projects/state.ts'
import {digest} from './return.ts'

const Run=z.strictObject({run:z.string().min(1),recipe:Recipe,grant:Grant})
type Run=z.infer<typeof Run>
const address={
  run:z.string().min(1),action:z.int().nonnegative(),basis:z.string().length(64),
  producer:z.literal('projects/storage.save'),standing:z.literal('observed in memory')
}
const Record=Outcome.extend(address)
const Address=Record.omit({status:true,message:true})
const Refresh=z.strictObject({
  ...Address.shape,producer:z.literal('projects/storage.load'),
  save:z.string().length(64),tick:z.int().nonnegative(),project:Project
})

// One supported write position. Recompute from the seed, never trace.initial.
// The first pass has no outcome and runs pure transitions only.
export function plan(seed:Seed,request:Run){
  const {run,recipe,grant}=Run.parse(request)
  const ops=recipe.sequence.map(a=>a.op).join(',')
  if(ops!=='back'&&ops!=='back,save')throw Error('outside journal')
  const trace=execute(seed,recipe,grant)
  const last=trace.steps.at(-1)!
  const command=last.state.receiver==='projects'&&last.state.projects.host.pending
  if(!command||command.kind!=='save')return {trace}
  const key={id:command.id,commandSha256:digest(command),run,action:last.tick,
    basis:digest([recipe,grant]),producer:'projects/storage.save',standing:'observed in memory'} as const
  return {trace,key,command}
}

// Witness digests live with the trusted fixture observer, outside the supplied tape.
// Neither a matching address nor a self-reported status can replace that observation.
export function replay(seed:Seed,request:Run,tape:unknown[],witnesses:readonly string[]){
  const {trace,key,command}=plan(seed,request)
  if(tape.length!==(key?1:0)||witnesses.length!==tape.length)throw Error('outcome count')
  if(!key||!command)return {trace}
  const record=Record.parse(tape[0])
  const {message,status,...actual}=record
  if(digest(actual)!==digest(Address.parse(key)))throw Error('wrong action')
  if(digest(record)!==witnesses[0])throw Error('unwitnessed receipt')
  const receipt={id:key.id,commandSha256:key.commandSha256,message,status}
  const again=execute(seed,request.recipe,request.grant,[receipt])
  if(again.final.receiver!=='projects'||!again.steps.at(-1)?.outcome)throw Error('not consumed')
  const state=again.final.projects
  if(!state.host.uncertain)return {trace:again,record}
  // Re-enter the held receiver, including its guard against another write.
  const retry=projectStep(state,{op:'save'},request.grant)
  if(retry.stop!=='reconcile original request'||retry.effects.length)throw Error('unsafe retry')
  return {trace:again,record,retry:retry.stop,refresh:{...key,producer:'projects/storage.load',
    save:digest(record)}}
}

// A separate observation of this one-record store. A read error supplies no proof.
// This probe supports only a matching saved copy under the same still-live grant.
export function recover(seed:Seed,request:Run,tape:unknown[],witnesses:readonly string[],
                        tick:number,readback:unknown,witness:string){
  const {trace,refresh}=replay(seed,request,tape,witnesses)
  if(!refresh||trace.final.receiver!=='projects')throw Error('nothing to reconcile')
  const {host}=trace.final.projects
  const g=request.grant
  if(!Number.isSafeInteger(tick)||tick<=refresh.action||tick>=g.until||tick>=(g.revokedAt??Infinity))
    throw Error('refresh held')
  const observed=Refresh.parse(readback)
  const {project}=observed
  const expected=Refresh.parse({...refresh,tick,project})
  if(digest(observed)!==digest(expected)||digest(readback)!==witness)throw Error('wrong readback')
  if(host.uncertain?.kind!=='save'||digest(project)!==digest(host.uncertain.project))
    throw Error('unresolved write')
  return transition(host,{type:'loaded',shelf:{catalog:seed.models,issues:[],projects:[project]}})
}
