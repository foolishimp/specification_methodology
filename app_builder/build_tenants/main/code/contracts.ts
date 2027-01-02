import { z } from 'zod'

export const ModelId = z.enum(['delivery', 'fixing', 'calendar', 'amount', 'compute', 'review', 'lock', 'case'])
export type Key = z.infer<typeof ModelId>
export const Revision = z.enum(['A', 'B'])
export type Rev = z.infer<typeof Revision>
export const Pin = z.object({key: ModelId, rev: Revision}).strict()
export type Pin = z.infer<typeof Pin>
export const isPin = (pin:Pin) => Pin.safeParse(pin).success &&
  (pin.rev === 'A' || pin.key === 'fixing' || pin.key === 'calendar')

export const terms = {
  title:'Model name', owner:'Owner', purpose:'Purpose and limits', claim:'Claim to support',
  evidence:'Evidence and source', entities:'Entities and relationships', operation:'Operation',
  inputs:'Inputs and units', condition:'Precondition', law:'Rule or procedure', output:'Output and units', failure:'Failure and uncertainty', effects:'Permitted effects'
}
export type Field = keyof typeof terms
const text = z.string().max(1200)
const details = z.object({
  title:z.string().max(80), owner:z.string().max(80), purpose:text, claim:text, evidence:text, entities:text,
  operation:text, inputs:text, condition:text, law:text, output:text, failure:text, effects:text,
}).strict()
export type Details = z.infer<typeof details>
export type Fact = {id:string, label:string, time:string, body:string, kind:'Observed'|'Assumption'|'Derived'}
export type Publication = Pin & Details & {
  id:string, group:string, facts:Fact[], valid:string, inputsFrom:Key[], usedBy:Key[]
}
const serial = z.number().int().positive().max(1e9)
export const Draft = z.object({
  id:serial, base:Pin.refine(isPin).nullable(), fields:details, note:text,
}).strict().refine(x=>!!x.fields.title.trim() && !!x.fields.purpose.trim())
export type Draft = z.infer<typeof Draft>
export const Review = z.enum(['available','away','substitute','unverified','same','deadlock','lost','inaccessible','refused'])
export const Plan = z.object({
  cutoff:z.enum(['16:00','16:10']), fixing:Revision, calendar:Revision,
  price:z.enum(['history','missing','barrel','unbound','cycle']),
  monday:z.enum(['covered','unknown']), workers:z.number().int().min(1).max(4),
  memory:z.number().int().min(4).max(64), prepare:z.enum(['service','human']),
  degraded:z.boolean(), review:Review, response:z.enum(['pending','observed']),
}).strict()
export type Plan = z.infer<typeof Plan>
export const baseline:Plan = {
  cutoff:'16:00', fixing:'A', calendar:'A', price:'history', monday:'covered',
  workers:4, memory:12, prepare:'service', degraded:false, review:'available', response:'pending'
}
export const pinFor = (plan:Plan,key:Key):Pin=>({key,rev:key==='fixing'||key==='calendar'?plan[key]:'A'})
export const Step = z.object({key:ModelId, title:text, value:text, detail:text, status:z.enum(['ok','blocked','waiting','unknown'])}).strict()
export type Step = z.infer<typeof Step>
// A fork names the immutable source and its inputs. A reused ID is insufficient.
export const Fork=z.object({from:serial,inputs:Plan,name:z.string().max(60)}).strict()
export type Fork=z.infer<typeof Fork>
export const Run = z.object({id:serial, observes:serial.optional(), fork:Fork.optional(), plan:Plan, steps:z.array(Step).min(1).max(12)}).strict()
export type Run = z.infer<typeof Run>
// Early G7.1 snapshots can lack a link. Preserve their provenance gap on read.
export const unlinkedCheck=(r:Run)=>r.plan.response==='observed'&&r.observes===undefined
export const Library = z.object({
  format:z.literal('G7.1'), serial:z.number().int().min(0).max(1e9),
  drafts:z.array(Draft).max(100), runs:z.array(Run).max(100)
}).strict().refine(x=>{
  const ids=[...x.drafts,...x.runs].map(item=>item.id)
  const observed=new Set<number>()
  return new Set(ids).size===ids.length && ids.every(id=>id<=x.serial) && x.runs.every(r=>{
    if(r.fork){
      const a=x.runs.find(run=>run.id===r.fork!.from)
      if(!a||a.id>=r.id||a.plan.response!=='pending'||!same(a.plan,r.fork.inputs)||unlinkedCheck(r))return false
    }
    if(r.observes===undefined)return !unlinkedCheck(r)||r.steps.at(-1)?.title==='Reconcile decision'
    const prior=x.runs.find(run=>run.id===r.observes)
    if(!prior||prior.id>=r.id||observed.has(prior.id)||prior.steps.at(-1)?.value!=='Response lost')return false
    observed.add(prior.id)
    return r.plan.response==='observed' && same(r.fork,prior.fork) && same({...prior.plan,response:'observed'},r.plan)
  })
})
export type Library=z.infer<typeof Library>
export const empty = ():Library=>({format:'G7.1',serial:0,drafts:[],runs:[]})
export function blank():Details {
  return {title:'',owner:'',purpose:'',claim:'',evidence:'',entities:'',operation:'',inputs:'',condition:'',law:'',output:'',failure:'',effects:''}
}
export const same = (x:unknown,y:unknown)=>JSON.stringify(x)===JSON.stringify(y)
