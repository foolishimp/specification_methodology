import type {bind} from './model.ts'

type Kind='input'|'allocate'|'calculate'|'check'|'review'|'stop'|'unknown'
type Event={tick:number,cause:number,kind:Kind,text:string}
export const decimal=(n:number)=>String(Number(n.toFixed(3)))

export function run(plan:ReturnType<typeof bind>){
  const {application:app,stack,resources:r}=plan
  const limits=app.limits
  const binding={application:app,stack}
  const events:Event[]=[]
  function emit(kind:Kind,text:string){
    if(events.length>=app.bound)throw Error('Event budget exhausted')
    events.push({tick:events.length+1,cause:events.length,kind,text})
  }
  emit('input',app.count+' confirmations · '+app.terms.fixing+' at '+app.terms.cutoff+' · preserve input order')
  emit('allocate',stack.workers+' workers · '+r.shares.join(' + ')+' confirmations')
  const timing=stack.kind==='sample'?'Sample':'Estimate'
  emit('calculate',timing+' · '+decimal(r.work)+' ms parallel work + '+decimal(r.overhead)+' ms overhead = '+decimal(r.elapsed)+' ms')
  const failures:string[]=[],gaps:string[]=[]
  if(stack.workers>limits.workers)failures.push('Worker limit exceeded by '+(stack.workers-limits.workers))
  if(r.elapsed>limits.elapsed)failures.push('Deadline missed by '+decimal(r.elapsed-limits.elapsed)+' ms')
  if(r.peak===null)gaps.push('Isolated peak working space unknown')
  else if(r.peak>limits.peak)failures.push('Peak exceeds the limit by '+decimal(r.peak-limits.peak)+' MiB')
  const status=failures.length?'failed':gaps.length?'unknown':'eligible'
  const reason=[...failures,...gaps].join(' · ')
  emit('check',(r.peak===null?'Peak unknown':decimal(r.peak)+' MiB')+' · '+
    (r.credits===null?'Cost unknown':r.credits+' credits')+' · '+(reason||decimal(limits.elapsed-r.elapsed)+' ms spare'))
  if(status==='eligible')emit('review','Ready for independent review. No approval given.')
  else emit(status==='failed'?'stop':'unknown',reason+'. Hold for review.')
  return {binding,resources:r,events,status,failures,gaps}
}
export type Run=ReturnType<typeof run>
export type Pair=[Run,Run]
export function difference(a:Run,b:Run){
  const left=a.resources,right=b.resources
  if(a.binding.application.id!==b.binding.application.id)return 1
  if(JSON.stringify(left.shares)!==JSON.stringify(right.shares))return 2
  if(left.overhead!==right.overhead||JSON.stringify(left.durations)!==JSON.stringify(right.durations)||
    (a.binding.stack.kind==='sample')!==(b.binding.stack.kind==='sample'))return 3
  if(left.peak!==right.peak||left.credits!==right.credits||a.status!==b.status)return 4
  return null
}
