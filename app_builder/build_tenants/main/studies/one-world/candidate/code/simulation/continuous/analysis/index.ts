import {cutoffMinute} from '../../time.ts'

const FORMAT = 'multiverse.g7-flow/3'
type JsonObject = Record<string, any>
export type Question = {
  subject:string; trial:string|null; branch:string|null; role:string
  position:number|'latest'|null; effective:number|null; known:number|null
}
export type Confirmation = {through:number; complete:boolean}|null
export type InputState = {required:boolean; available:boolean; admitted:boolean; consumed:boolean}
export type Fact = {
  id:string; kind:string; at:number; effective:number; actor:string; source:string
  causes:string[]; clock?:string; order?:number; subject?:string; branch?:string
  known?:number; role?:string; scope?:string; state?:string; rule?:string
  inputs?:Record<string,InputState>; roles?:string[]
}
export type Answer = {
  question:Question; confirmed:Confirmation; facts?:Fact[]
  inputs?:{id:string; at?:number;source?:string;actor?:string}[]; path?:string[]
  calendar?:{id:string; day:string; zone:string; deadline:string; readerZone?:string}
  publications?:unknown[]
}
export type Issue = {reason:string; event:string|null; detail:string}
export type Diagnosis = {
  question:Question; confirmed:Confirmation; state:string; evidence:string[]
  durations:number[]|null; mechanism:string[]
}

function object(value:unknown): value is JsonObject {
  return value!==null && typeof value==='object' && !Array.isArray(value)
}
function strings(value:unknown):value is string[] {
  return Array.isArray(value) && value.every(x=>typeof x==='string' && x.length>0)
}
function integer(value:unknown):value is number {return Number.isSafeInteger(value)}
function fail(message:string):never {throw new Error('Invalid analysis binding: '+message)}
function envelope(value:unknown):JsonObject {
  if(!object(value)||value.format!==FORMAT)fail('unsupported format')
  return value
}

// The platform owns authentication and normalisation. This boundary checks the
// shape and coordinates it receives, never reads a history to fill its gaps.
function answerFrom(value:unknown):Answer {
  if(!object(value)||!object(value.question))fail('answer/question required')
  const q=value.question
  if(!['subject','role'].every(k=>typeof q[k]==='string'&&q[k]))fail('subject/standpoint')
  if(q.trial===null) {
    if(q.branch!==null||q.position!==null||q.effective!==null||q.known!==null||value.confirmed!==null
      ||!Array.isArray(value.publications))fail('static coordinates')
  } else {
    if(typeof q.trial!=='string'||!q.trial||typeof q.branch!=='string'||!q.branch
      ||!integer(q.known)||!integer(q.effective)||!(integer(q.position)||q.position==='latest'))fail('run coordinates')
    const c=value.confirmed
    if(!object(c)||!integer(c.through)||typeof c.complete!=='boolean'||q.known>c.through
      ||(q.position!=='latest'&&q.position!==c.through))fail('confirmation')
    if(!Array.isArray(value.facts))fail('facts required')
    for(const f of value.facts) {
      if(!object(f)||!['id','kind','actor','source'].every(k=>typeof f[k]==='string'&&f[k])
        ||!integer(f.at)||!integer(f.effective)||!strings(f.causes))fail('fact shape')
      if(f.at>c.through||f.at>q.known||f.effective>q.effective
        ||(f.known!==undefined&&(!integer(f.known)||f.known>q.known)))fail('fact beyond answer')
      if((f.subject!==undefined&&f.subject!==q.subject)||(f.branch!==undefined&&f.branch!==q.branch))fail('crossed fact')
      if(f.order!==undefined&&(!integer(f.order)||f.order<1))fail('event order')
      if(f.inputs!==undefined) {
        if(!object(f.inputs))fail('input states')
        for(const state of Object.values(f.inputs)) {
          if(!object(state)||!['required','available','admitted','consumed'].every(k=>typeof state[k]==='boolean'))fail('input state')
        }
      }
    }
  }
  if(value.path!==undefined&&(!strings(value.path)||new Set(value.path).size!==value.path.length))fail('path')
  if(value.inputs!==undefined&&(!Array.isArray(value.inputs)||value.inputs.some((i:unknown)=>
    !object(i)||typeof i.id!=='string'||!i.id||(i.at!==undefined&&!integer(i.at)))))fail('input pins')
  return structuredClone(value) as Answer
}

function context(a:Answer) {
  const facts=a.facts??[], byId=new Map<string,Fact>(), pins=new Map<string,{id:string;at?:number}>()
  const conflicts=new Set<string>()
  for(const f of facts) {if(byId.has(f.id))conflicts.add(f.id);else byId.set(f.id,f)}
  for(const p of a.inputs??[]) {if(pins.has(p.id)||byId.has(p.id))conflicts.add(p.id);else pins.set(p.id,p)}
  const issue=(reason:string,event:string|null,detail:string):Issue=>({reason,event,detail})
  const cache=new Map<string,Issue|null>()
  function support(id:string,visiting=new Set<string>()):Issue|null {
    if(conflicts.has(id))return issue('conflicting-observations',id,'Identity has multiple observations.')
    if(cache.has(id))return cache.get(id)!
    if(visiting.has(id))return issue('conflicting-observations',id,'Causal cycle.')
    if(pins.has(id))return null
    const f=byId.get(id)
    if(!f)return issue('missing',id,'Referenced evidence is absent from this permitted answer.')
    if(a.question.role==='record'&&f.order===undefined)return issue('missing-order',id,'Record inspection needs the recorded event order.')
    visiting.add(id)
    for(const cause of f.causes) {
      const previous=byId.get(cause),pin=pins.get(cause)
      if((previous&&(previous.at>f.at||(previous.order!==undefined&&f.order!==undefined&&previous.order>=f.order)))
        ||(pin?.at!==undefined&&pin.at>f.at))return issue('conflicting-observations',id,'Cause does not precede its consequence.')
      const gap=support(cause,visiting)
      if(gap)return gap
    }
    visiting.delete(id);cache.set(id,null);return null
  }
  // V3's dated answers are already normalised by the owner to UTC minutes.
  // These are the declared channels, not a conversion guessed from a label.
  const channels=new Set(['valuation','ledger','inbox','calendar'])
  let mappedCalendar=false
  try {if(a.calendar){cutoffMinute(a.calendar.day,a.calendar.zone,a.calendar.deadline);mappedCalendar=true}}catch{/* unresolved */}
  function clock(f:Fact):Issue|null {
    return mappedCalendar&&f.clock&&channels.has(f.clock)?null:
      issue('unmapped-clock',f.id,'No supported dated v3 minute coordinate for this observation.')
  }
  return {facts,byId,pins,conflicts,issue,support,clock}
}

function analyse(a:Answer) {
  const c=context(a), issues:Issue[]=[]
  const decisions=c.facts.filter(f=>f.kind==='decision')
  const decision=decisions.at(-1)
  let state='unresolved'
  const evidence:string[]=[]
  for(const id of decision?.causes??[]) {
    if(c.support(id))break
    evidence.push(id)
  }
  if(decision) {
    let problem=c.support(decision.id)??c.clock(decision)
    const states=Object.values(decision.inputs??{})
    if(!problem&&!states.length)problem=c.issue('missing-obligations',decision.id,'Decision input obligations are absent.')
    if(!problem&&states.some(s=>(s.consumed&&!s.admitted)||(s.admitted&&!s.available)))
      problem=c.issue('conflicting-observations',decision.id,'Input lifecycle is inconsistent.')
    if(!problem&&decision.state==='ready'&&states.some(s=>s.required&&(!s.available||!s.admitted||!s.consumed)))
      problem=c.issue('conflicting-observations',decision.id,'Ready decision has an unmet mandatory input.')
    if(!problem&&decision.state==='blocked') {
      const seals=decision.causes.map(id=>c.byId.get(id)).filter((f):f is Fact=>f?.kind==='seal')
      if(!a.confirmed?.complete)problem=c.issue('incomplete-boundary',decision.id,'Partial coverage cannot prove exclusion.')
      else if(seals.length!==1||seals[0].at!==decision.at||seals[0].actor!==decision.actor)
        problem=c.issue('missing-boundary',decision.id,'Exclusion needs the relevant sealed inbox.')
      else problem=c.clock(seals[0])
    }
    if(problem)issues.push(problem)
    else if(['ready','blocked','waiting'].includes(decision.state??''))state=decision.state!
  } else issues.push(c.issue('missing-decision',null,'No permitted recorded decision.'))

  const mechanism:string[]=[]
  let stop:Issue|null=null, durations:number[]|null=null
  if(a.question.role!=='record'||!a.path?.length) {
    stop=c.issue(a.question.role==='record'?'missing':'withheld',null,'No permitted mechanism path.')
  } else {
    let previous:Fact|undefined
    for(const id of a.path) {
      const f=c.byId.get(id)
      const gap=c.support(id)??(f?c.clock(f):null)
      if(gap){stop=gap;break}
      if(!f){stop=c.issue('missing',id,'Path event absent.');break}
      if(previous&&!f.causes.includes(previous.id)) {
        stop=c.issue('missing-link',id,'The preceding path event is not a declared cause.');break
      }
      mechanism.push(id);previous=f
    }
    if(!stop) {
      const chain=mechanism.map(id=>c.byId.get(id)!)
      if(chain.map(f=>f.kind).join('/')==='start/calculated/recorded/desk/receipt') {
        durations=[chain[1].at-chain[0].at,chain[2].at-chain[1].at,chain[4].at-chain[3].at]
      } else stop=c.issue('unsupported-mechanism',null,'Path is not the declared three-stage measurement.')
    }
  }
  if(stop)issues.push(stop)
  const obligations=Object.entries(decision?.inputs??{}).sort(([a],[b])=>a.localeCompare(b)).map(([role,s])=>({
    role,...s,status:!s.required?'optional':s.consumed&&state==='ready'?'fulfilled':
      state!=='unresolved'&&s.admitted&&!s.consumed?'admitted-unused':
      state!=='unresolved'&&a.confirmed?.complete?'confirmed-outstanding':'unresolved'
  }))
  return {question:a.question,confirmed:a.confirmed,state,evidence,durations,mechanism,
    inputPins:a.question.role==='record'?(a.inputs??[]).map(p=>({id:p.id,at:p.at??null,
      source:p.source??null,actor:p.actor??null})).sort((a,b)=>a.id.localeCompare(b.id)):null,
    decision:decision?{id:decision.id,at:decision.at,rule:decision.rule??null,
      recordedState:decision.state??null,inputs:decision.inputs??{}}:null,
    obligations,stop,issues}
}

/** Exact public v3 adapter. It emits no private analysis extensions. */
export function diagnose(input:unknown):{format:string;diagnosis:Diagnosis} {
  const a=answerFrom(envelope(input).answer)
  const {question,confirmed,state,evidence,durations,mechanism}=analyse(a)
  return {format:FORMAT,diagnosis:{question,confirmed,state,evidence,durations,mechanism}}
}

/** Rich local evidence report, preserving uncertainty even if a decision survives. */
export function inspectEvidence(input:unknown) {
  return {format:FORMAT,report:analyse(answerFrom(envelope(input).answer))}
}

function canonical(value:unknown):string {
  if(Array.isArray(value))return '['+value.map(canonical).join(',')+']'
  if(object(value))return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}'
  return JSON.stringify(value)
}

/** Compare two independently authorised answers; never combine their access. */
export function compareAnswers(input:unknown) {
  const e=envelope(input),left=answerFrom(e.left),right=answerFrom(e.right)
  if(left.question.subject!==right.question.subject||left.question.role!==right.question.role)
    fail('comparison requires the same subject and standpoint')
  const l=analyse(left),r=analyse(right),lc=context(left),rc=context(right)
  const matchingHorizon=left.question.known===right.question.known&&left.question.effective===right.question.effective
    &&left.confirmed?.through===right.confirmed?.through
  const sameAxis=matchingHorizon&&left.calendar?.day===right.calendar?.day
  const receiptView=(a:Answer)=> (a.facts??[]).filter(f=>f.kind==='receipt').map(f=>({
    role:f.role??null,at:f.at,effective:f.effective,source:f.source,clock:f.clock??null,actor:f.actor
  })).sort((a,b)=>canonical(a).localeCompare(canonical(b)))
  let firstDivergence:{index:number;left:string;right:string;fields:string[]}|null=null
  const count=Math.min(l.mechanism.length,r.mechanism.length)
  if(sameAxis)for(let i=0;i<count;i++) {
    const a=lc.byId.get(l.mechanism[i])!,b=rc.byId.get(r.mechanism[i])!
    const fields=(['kind','at','effective','source','actor','clock'] as const).filter(k=>a[k]!==b[k])
    if(fields.length){firstDivergence={index:i,left:a.id,right:b.id,fields};break}
  }
  const complete=!!(l.durations&&r.durations&&sameAxis)
  const durationDelta=complete?r.durations!.map((v,i)=>v-l.durations![i]):null
  // Partial evidence may show a first divergence, but never whole-path equality.
  const mechanismRelation=firstDivergence?'different':complete?'equal':'unresolved'
  return {format:FORMAT,comparison:{
    left:l,right:r,matchingHorizon,
    inputsEqual:l.inputPins&&r.inputPins?canonical(l.inputPins)===canonical(r.inputPins):null,
    receiptsEqual:sameAxis&&left.confirmed?.complete&&right.confirmed?.complete
      &&lc.facts.filter(f=>f.kind==='receipt').every(f=>!lc.clock(f)&&!lc.conflicts.has(f.id))
      &&rc.facts.filter(f=>f.kind==='receipt').every(f=>!rc.clock(f)&&!rc.conflicts.has(f.id))?
      canonical(receiptView(left))===canonical(receiptView(right)):null,
    decisionsEqual:l.state!=='unresolved'&&r.state!=='unresolved'&&matchingHorizon?
      canonical(l.decision&&{...l.decision,id:null})===canonical(r.decision&&{...r.decision,id:null}):null,
    mechanismRelation,firstDivergence,durationDelta,
    unresolved:!complete||l.issues.length>0||r.issues.length>0,
    limit:!sameAxis?'Different time coordinates; no quantitative comparison.':
      !complete?'Only supported prefixes are comparable; identical receipts do not establish a cause.':null
  }}
}
