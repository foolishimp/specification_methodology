// T-032 / REQ-RUN-002: the owner supplies history and current authority.
// No transport, filesystem, scheduler or oracle is reachable from this module.
import {cutoffMinute} from '../../time.ts'
export const FORMAT = 'multiverse.g7-flow/3'
export type Data = Record<string, any>
export const clone = <T>(x:T):T => structuredClone(x)
export function requireThat(ok:unknown):asserts ok { if(!ok) throw Error('Invalid read binding') }
export function canonical(x:any):string {
  if(Array.isArray(x)) return '['+x.map(canonical).join(',')+']'
  if(x && typeof x==='object') return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}'
  return JSON.stringify(x)
}
export const same=(a:unknown,b:unknown)=>canonical(a)===canonical(b)
const text=(x:unknown)=>typeof x==='string'&&x.length>0
const minute=(x:unknown)=>Number.isSafeInteger(x)
const list=(x:any)=>Array.isArray(x)
export function keys(x:Data, allowed:string[]) { requireThat(x && typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>allowed.includes(k))) }
const unique=(a:any[])=>new Set(a).size===a.length
const questionKeys=['subject','trial','branch','role','position','effective','known']
export function authorize(question:Data,request:Data,grant:Data) {
  keys(question,questionKeys);requireThat(questionKeys.every(k=>Object.hasOwn(question,k)))
  keys(request,['id','caller','grant']);requireThat(['id','caller','grant'].every(k=>text(request[k])))
  keys(grant,['id','caller','active','subject','trial','branch','role'])
  requireThat(grant.active===true&&grant.id===request.grant&&grant.caller===request.caller)
  requireThat(['subject','trial','branch','role'].every(k=>grant[k]===question[k]))
  requireThat(text(question.subject)&&text(question.role))
}
const eventKeys=['id','kind','subject','branch','order','clock','actor','source','at','effective','causes','visible','known','call','role','roles','scope','rule','inputs','state','target']
function validateHistory(h:Data) {
  requireThat(text(h.subject)&&text(h.trial)&&text(h.branch)&&minute(h.through)&&typeof h.complete==='boolean')
  requireThat(list(h.events)&&list(h.inputs)&&list(h.roles)&&unique(h.roles)&&h.roles.every(text))
  requireThat(['inbox/1','observed/1'].includes(h.protocol?.type))
  if(h.protocol.type==='observed/1'){
    keys(h.protocol,['type'])
    keys(h,['subject','trial','branch','protocol','through','clocks','roles','inputs','events','complete','commands','provenance'])
    requireThat(!h.commands||h.commands.length===0)
  }
  const seen=new Map<string,Data>()
  for(const x of h.inputs){
    keys(x,['id','at','actor','source','type','target'])
    requireThat(text(x.id)&&minute(x.at)&&!seen.has(x.id));seen.set(x.id,x)
  }
  let at=-Infinity
  for(const [i,e] of h.events.entries()){
    keys(e,eventKeys)
    requireThat(text(e.id)&&!seen.has(e.id)&&e.subject===h.subject&&e.branch===h.branch&&e.order===i+1)
    requireThat(minute(e.at)&&minute(e.effective)&&e.at>=at&&e.at<=h.through)
    requireThat(['kind','actor','source','clock'].every(k=>text(e[k]))&&text(h.clocks?.[e.clock]))
    requireThat(list(e.causes)&&unique(e.causes)&&e.causes.every((id:string)=>seen.has(id)&&seen.get(id)!.at<=e.at))
    for(const id of e.causes){
      const parent=seen.get(id)!
      requireThat(!parent.clock||parent.clock===e.clock||h.clocks[parent.clock]==='utc-minute'&&h.clocks[e.clock]==='utc-minute')
    }
    requireThat(list(e.visible)&&unique(e.visible)&&e.visible.every((r:string)=>h.roles.includes(r)))
    for(const k of ['call','role','scope','rule','state','target'])if(e[k]!==undefined)requireThat(text(e[k]))
    if(e.roles!==undefined)requireThat(list(e.roles)&&unique(e.roles)&&e.roles.every(text))
    if(e.known!==undefined){
      requireThat(e.known&&typeof e.known==='object'&&!list(e.known))
      for(const [r,k] of Object.entries(e.known)) requireThat(h.roles.includes(r)&&minute(k)&&(k as number)>=e.at)
    }
    seen.set(e.id,e);at=e.at
  }
  if(h.protocol.type==='inbox/1') validateInbox(h)
}
function validateInbox(h:Data){
  const p=h.protocol, policy=p.policy
  requireThat(policy&&text(policy.id)&&h.rule===policy.id&&['seal','wait'].includes(policy.mode))
  requireThat(list(policy.required)&&policy.required.length>0&&unique(policy.required)&&policy.required.every((r:string)=>[p.supplied,p.derived].includes(r)))
  requireThat(p.supplied!==p.derived&&same(p.roles,h.roles)&&same(p.calendar,h.calendar)&&same(p.clocks,h.clocks))
  requireThat(Object.values(h.clocks).every(x=>x==='utc-minute'))
  const cutoff=cutoffMinute(h.calendar.day,h.calendar.zone,h.calendar.deadline)
  requireThat(list(p.pins)&&p.pins.filter((pin:Data)=>pin.at<=h.through).every((pin:Data)=>h.inputs.some((x:Data)=>same(x,pin))))
  const inputs=new Map<string,Data>(h.inputs.map((x:Data)=>[x.id,x]))
  requireThat(inputs.has(h.rule)&&inputs.has(h.calendar.id)&&inputs.get('run')?.type==='run')
  requireThat(list(p.argumentOrder)&&unique(p.argumentOrder)&&p.argumentOrder.every((r:string)=>p.pins.some((pin:Data)=>pin.id===p.args[r])))
  const events=new Map<string,Data>()
  const receipts=new Map<string,Data>(), admissions=new Map<string,Data>()
  let sealed=false, consumed=false
  const workParent:Record<string,string>={calculated:'start',recorded:'calculated',desk:'recorded'}
  for(const e of h.events){
    const channel=p.channels?.[e.id]
    requireThat(channel&&['kind','actor','source','clock','visible'].every(k=>same(e[k],channel[k])))
    requireThat(text(channel.node)&&text(channel.owner))
    let causes:string[]|undefined
    if(e.kind==='start'){
      causes=[...p.argumentOrder.map((r:string)=>p.args[r]),'run']
      requireThat(text(e.call)&&e.effective===e.at)
    } else if(workParent[e.kind]){
      const parent=events.get(workParent[e.kind]);requireThat(parent&&e.call===parent.call&&e.effective===parent.effective)
      causes=[parent.id]
    } else if(e.kind==='receipt'){
      requireThat([p.supplied,p.derived].includes(e.role)&&!receipts.has(e.role))
      const parent=e.role===p.supplied?inputs.get(p.bindings[p.needs[p.supplied]]):events.get('desk')
      requireThat(parent);causes=[parent.id]
      if(e.role===p.supplied)requireThat(e.at===parent.at&&e.effective===parent.at)
      else requireThat(e.effective===parent.effective)
      // Same-minute receipts precede the seal, including equality at cutoff.
      requireThat(!(sealed&&e.at<=cutoff));receipts.set(e.role,e)
    } else if(e.kind==='admission'){
      const receipt=receipts.get(e.role)
      requireThat(receipt&&!admissions.has(e.role)&&!sealed&&e.at===receipt.at&&e.effective===e.at)
      if(policy.mode==='seal')requireThat(e.at<=cutoff)
      causes=[receipt.id,h.rule];admissions.set(e.role,e)
    } else if(e.kind==='seal'){
      requireThat(policy.mode==='seal'&&!sealed&&e.at===cutoff&&e.scope===p.scope)
      causes=['run',h.calendar.id,...[...receipts.values()].map(x=>x.id)];sealed=true
    } else if(e.kind==='decision'||e.kind==='consume'){
      requireThat(e.at>=cutoff&&(policy.mode!=='seal'||sealed&&e.at===cutoff))
      const required:string[]=policy.required
      const all=required.every(r=>admissions.has(r))
      const pairs=[...receipts.values()].filter(x=>admissions.has(x.role)).flatMap(x=>[x.id,admissions.get(x.role)!.id])
      causes=[h.rule,...pairs,policy.mode==='seal'?'seal':'run']
      if(e.kind==='consume'){
        requireThat(!consumed&&all&&same(e.roles,required));consumed=true
      } else {
        requireThat(e.rule===h.rule&&e.state===(all?'ready':policy.mode==='seal'?'blocked':'waiting'))
        const status:Data={}
        for(const r of [p.supplied,p.derived])status[r]={required:required.includes(r),available:receipts.has(r),admitted:admissions.has(r),consumed:all&&required.includes(r)}
        requireThat(same(e.inputs,status))
        if(all){requireThat(consumed);causes.push('consume')}
        if(e.id==='close')requireThat(e.at===cutoff)
      }
    } else if(e.kind==='packet'){
      const decision=[...events.values()].filter(x=>x.kind==='decision').at(-1)
      requireThat(consumed&&decision?.state==='ready'&&decision.at===e.at);causes=[decision!.id,'consume']
    } else if(e.kind==='correction'){
      const target=events.get(e.target), amend=inputs.get('amend')
      requireThat(target&&amend&&amend.type==='correct'&&amend.target===e.target&&amend.source===e.source&&amend.at===e.at&&e.effective===target.effective)
      causes=[e.target,'amend']
    } else requireThat(false)
    requireThat(same(causes,e.causes));events.set(e.id,e)
  }
  if(h.complete&&h.through>=cutoff){
    requireThat(events.has('close')&&(policy.mode!=='seal'||events.has('seal')))
    if([...events.values()].some(e=>e.kind==='decision'&&e.state==='ready'))requireThat(events.has('packet'))
  }
}
function staticAnswer(h:Data,q:Data):Data {
  requireThat(q.trial===null&&q.branch===null&&q.position===null&&q.effective===null&&q.known===null)
  requireThat(h.trial===null&&h.branch===null&&list(h.publications)&&!h.events&&!h.commands)
  const slash=q.subject.indexOf('/');requireThat(slash>0)
  const model=q.subject.slice(0,slash),item=q.subject.slice(slash+1)
  const publications=h.publications.filter((p:Data)=>(p.format==='multiverse.model/1'?p.id+'@'+p.revision:p.id)===model)
  requireThat(publications.length<=1)
  const p=publications[0]
  const exists=p&&(p.format==='multiverse.model/1'?p.items.some((x:Data)=>x.id===item):p.definitions.includes(item))
  return {question:clone(q),confirmed:null,publications:exists?clone(h.publications):[],...(!exists?{gap:{subject:q.subject,owner:p?.owner??'project'}}:{})}
}
export function read(input:Data):{format:string,reply:{request:Data,answer:Data}} {
  keys(input,['format','history','question','request','grant']);requireThat(input.format===FORMAT)
  const {history:h,question:q,request,grant}=input
  authorize(q,request,grant)
  requireThat(h.subject===q.subject&&h.trial===q.trial&&h.branch===q.branch&&list(h.roles)&&h.roles.includes(q.role))
  if(h.publications)return {format:FORMAT,reply:{request:clone(request),answer:staticAnswer(h,q)}}
  validateHistory(h)
  const through=q.position==='latest'?h.through:q.position
  requireThat(minute(through)&&through<=h.through&&minute(q.known)&&q.known<=through&&minute(q.effective))
  const record=q.role==='record'
  const known=(e:Data)=>record?e.at:(e.known?.[q.role]??e.at)
  const selected:Data[]=h.events.filter((e:Data)=>e.at<=through&&e.effective<=q.effective&&known(e)<=q.known&&(record||e.visible.includes(q.role)))
  const ids=new Set(selected.map(e=>e.id))
  const facts=selected.map(e=>{
    if(record)return clone(e)
    const fact:Data={}
    for(const k of ['id','kind','at','effective','source','actor','clock'])fact[k]=e[k]
    fact.known=known(e);fact.causes=e.causes.filter((id:string)=>ids.has(id))
    for(const k of ['role','roles','state','inputs','rule','target'])if(e[k]!==undefined){
      if(k==='target'&&!ids.has(e[k]))continue
      fact[k]=clone(e[k])
    }
    return fact
  })
  const answer:Data={question:clone(q),confirmed:{through,complete:h.complete},facts}
  if(h.protocol.type==='inbox/1'){
    answer.calendar=clone(h.calendar)
    answer.relations=selected.map(e=>{
      const c=h.protocol.channels[e.id]
      return {event:e.id,from:c.node,type:'owner',to:c.owner,actor:c.actor}
    })
    if(record&&ids.has('start')) answer.relations.push(...h.protocol.links.map((l:Data)=>({event:'start',...clone(l)})))
    if(record&&ids.has('start'))answer.path=['start','calculated','recorded','desk',h.protocol.derived+'.in']
  }
  if(record){
    const cited=new Set(selected.flatMap(e=>e.causes))
    answer.inputs=clone(h.inputs.filter((x:Data)=>cited.has(x.id)))
  }
  return {format:FORMAT,reply:{request:clone(request),answer}}
}
