import {cutoffMinute} from '../../time.ts'
import {copy,equal,format,integer,requireThat,text} from './types.ts'
import type {Correction,Event,History,Plan,Protocol,RunState,SimulationInput} from './types.ts'
import {inboxState,restorePrefix,validateHistory,validateProtocol} from './evidence.ts'
export {restorePrefix,replay,validateHistory,knownAt,visibleAt} from './evidence.ts'
export type {Command,Correction,Event,History,Plan,Protocol,RunState,SimulationInput} from './types.ts'

function validateInput(value:SimulationInput) {
 requireThat(value?.format===format,'Unsupported format')
 requireThat(Object.keys(value).every(k=>['format','plan','commands'].includes(k)),'Undeclared simulation input')
 const p=value.plan
 requireThat(p&&text(p.trial)&&text(p.branch)&&text(p.subject)&&p.unit==='minute','Invalid plan identity/unit')
 validateProtocol(p.protocol)
 for(const k of ['clocks','calendar','roles','pins','needs','bindings'] as const)requireThat(equal(p[k],p.protocol[k]),'Plan/protocol disagreement: '+k)
 requireThat(p.rule===p.protocol.policy.id&&p.cutoff===cutoffMinute(p.calendar.day,p.calendar.zone,p.calendar.deadline),'Rule/calendar disagreement')
 requireThat([p.start,p.compute,p.record,p.through,p.costMinutes].every(integer)&&(p.deliver===null||integer(p.deliver)),'Invalid time/duration/cost')
 requireThat(p.calls?.length===1&&text(p.calls[0].id)&&p.calls[0].definition===p.protocol.operation&&equal(p.calls[0].args,p.protocol.args),'Runner supports one bound call')
 requireThat(p.costMinutes===p.compute*p.calls.length,'Cost/workload disagreement')
 const ids=new Set<string>()
 for(const pin of p.pins){
  requireThat(text(pin.id)&&integer(pin.at)&&text(pin.actor)&&text(pin.source)&&!ids.has(pin.id),'Invalid pin')
  ids.add(pin.id)
 }
 for(const id of ['run',p.rule,p.calendar.id,'amend',...Object.keys(p.protocol.channels)]){
  requireThat(!ids.has(id),'Input/event identity collision');ids.add(id)
 }
 for(const role of p.protocol.argumentOrder)requireThat(p.pins.find(pin=>pin.id===p.protocol.args[role])!.at<=p.start,'Argument unavailable at start')
 for(const role of [p.protocol.supplied,p.protocol.derived])requireThat(p.mappings?.[role]===p.protocol.channels[role+'.in'].clock,'Receipt clock mapping mismatch')
 requireThat(p.queue?.unit==='ms'&&text(p.queue.clock)&&text(p.queue.source)&&integer(p.queue.restore),'Invalid independent queue assumption')
 requireThat(Array.isArray(p.references)&&p.references.every(r=>r.call===p.calls[0].id),'Unbound call reference')
 if(p.provenance)requireThat(Array.isArray(p.provenance)&&p.provenance.every(v=>text(v.source)&&text(v.detail)),'Invalid provenance')
 const commands=value.commands
 requireThat(Array.isArray(commands)&&commands.length>=1&&commands.length<=2,'Expected run and optional correction')
 requireThat(commands[0]?.type==='run'&&text(commands[0].actor)&&text(commands[0].source)&&Object.keys(commands[0]).every(k=>['type','actor','source'].includes(k)),'Invalid owner run command')
 if(commands.length===2){
  const c=commands[1]
  requireThat(c.type==='correct','Unsupported command')
  validateCorrection(p.protocol,c)
  requireThat(c.at<=p.through,'Correction beyond run horizon')
 }
 return copy(value)
}
function validateCorrection(p:Protocol,c:Correction){
 requireThat(c?.type==='correct'&&integer(c.at)&&text(c.target)&&c.target!=='correct'&&Object.hasOwn(p.channels,c.target)&&c.source===p.channels.correct.source,'Invalid correction; rule changes need another trial')
 requireThat(Object.keys(c).every(k=>['type','at','source','target'].includes(k)),'Undeclared correction field')
}
export function createRun(value:SimulationInput):RunState {
 const {plan:p,commands}=validateInput(value)
 const history:History={trial:p.trial,branch:p.branch,subject:p.subject,rule:p.rule,calendar:copy(p.calendar),clocks:copy(p.clocks),through:0,
  inputs:[...copy(p.pins),{id:'run',at:0,...commands[0]},{id:p.rule,at:0},{id:p.calendar.id,at:0}],events:[],protocol:copy(p.protocol),
  complete:true,roles:copy(p.roles),costMinutes:p.costMinutes,commands:copy(commands),queue:copy(p.queue)}
 if(p.provenance)history.provenance=copy(p.provenance)
 if(commands[1]?.type==='correct')history.inputs.push({id:'amend',...commands[1]})
 return {plan:p,commands,history,done:false}
}
function append(h:History,id:string,at:number,effective:number,causes:string[],extra:Partial<Event>={}) {
 requireThat(h.protocol.type==='inbox/1','Observed history cannot execute')
 const c=h.protocol.channels[id]
 requireThat(c,'Missing event channel')
 const e:Event={id,kind:c.kind,branch:h.branch,subject:h.subject,actor:c.actor,source:c.source,clock:c.clock,at,effective,
  causes:copy(causes),visible:copy(c.visible),...copy(extra),order:h.events.length+1}
 h.events.push(e)
}
type Task={id:string;at:number;priority:number}
function candidates(state:RunState):Task[] {
 const {plan:p,history:h,commands}=state,pr=p.protocol
 const get=(id:string)=>h.events.find(e=>e.id===id)
 const tasks:Task[]=[]
 const add=(id:string,at:number|undefined,priority:number)=>{if(!get(id)&&at!==undefined)tasks.push({id,at,priority})}
 add('start',p.start,0)
 add('calculated',get('start')&&get('start')!.at+p.compute,1)
 add('recorded',get('calculated')&&get('calculated')!.at+p.record,2)
 add('desk',get('recorded')?.at,3)
 add(pr.supplied+'.in',p.pins.find(pin=>pin.id===pr.bindings[pr.needs[pr.supplied]])!.at,10)
 add(pr.derived+'.in',p.deliver===null?undefined:get('desk')&&get('desk')!.at+p.deliver,11)
 // Admissions are a distinct phase after all same-minute receipts. Stable
 // task order preserves the recorded receipt order, including supplied-first ties.
 for(const receipt of h.events.filter(e=>e.kind==='receipt')){
  if(pr.policy.mode==='wait'||receipt.at<=p.cutoff)add('admit-'+receipt.role,receipt.at,15)
 }
 if(pr.policy.mode==='seal')add('seal',p.cutoff,20)
 add('close',p.cutoff,21)
 if(get('close')?.state==='waiting'&&!get('ready')){
  const ev=inboxState(pr,h.events,h.through)
  if(ev.ready)add('ready',Math.max(p.cutoff,...ev.admissions.filter(e=>pr.policy.required.includes(e.role!)).map(e=>e.at)),22)
 }
 const correction=commands[1]
 if(correction?.type==='correct'&&get(correction.target))add('correct',correction.at,30)
 return tasks.sort((a,b)=>a.at-b.at||a.priority-b.priority)
}
function perform(state:RunState,task:Task){
 const {plan:p,history:h,commands}=state,pr=p.protocol,{id,at}=task
 const get=(key:string)=>h.events.find(e=>e.id===key)!
 const work={call:p.calls[0].id}
 if(id==='start')append(h,id,at,at,[...pr.argumentOrder.map(r=>pr.args[r]),'run'],work)
 else if(['calculated','recorded','desk'].includes(id)){
  const previous={calculated:'start',recorded:'calculated',desk:'recorded'}[id]!
  append(h,id,at,get('start').effective,[previous],work)
 }else if(id===pr.supplied+'.in'||id===pr.derived+'.in'){
  const supplied=id===pr.supplied+'.in',role=supplied?pr.supplied:pr.derived
  append(h,id,at,supplied?at:get('desk').effective,supplied?[pr.bindings[pr.needs[role]]]:['desk'],{role})
 }else if(id==='admit-'+pr.supplied||id==='admit-'+pr.derived){
  const role=id.slice('admit-'.length)
  append(h,id,at,at,[role+'.in',p.rule],{role})
 }else if(id==='seal'){
  append(h,id,at,at,['run',p.calendar.id,...inboxState(pr,h.events,at).receipts.map(e=>e.id)],{scope:pr.scope})
 }else if(id==='close'||id==='ready'){
  const evidence=inboxState(pr,h.events,at),boundary=pr.policy.mode==='seal'?'seal':'run'
  const causes=[p.rule,...evidence.pairs,boundary]
  if(evidence.ready)append(h,'consume',at,at,causes,{roles:copy(pr.policy.required)})
  append(h,id,at,at,[...causes,...(evidence.ready?['consume']:[])],{rule:p.rule,inputs:evidence.inputs,state:evidence.ready?'ready':pr.policy.mode==='seal'?'blocked':'waiting'})
  if(evidence.ready)append(h,'packet',at,at,[id,'consume'])
 }else if(id==='correct'){
  const correction=commands[1] as Correction,target=get(correction.target)
  requireThat(at>=target.at,'Correction before target')
  append(h,id,at,target.effective,[target.id,'amend'],{target:target.id})
 }else throw Error('Unsupported scheduled event')
}

// One timestamp per step, including all zero-duration causal work and cutoff phases.
// The state is all data: JSON restart drops every temporary index without changing work.
function bindRecordedPlan(p:Plan,h:History,commands:SimulationInput['commands']) {
 requireThat(h.trial===p.trial&&h.branch===p.branch&&h.subject===p.subject&&equal(h.protocol,p.protocol),'Run/history mismatch')
 requireThat(h.through<=p.through&&h.costMinutes===p.costMinutes&&equal(h.commands,commands),'Run coverage/command disagreement')
 requireThat(equal(h.queue,p.queue),'Queue assumption disagreement')
 const expected=createRun({format,plan:p,commands}).history.inputs
 for(const pin of h.inputs)requireThat(expected.some(i=>equal(i,pin)),'Run input pin disagreement')
 requireThat(expected.filter(i=>i.at<=h.through).every(i=>h.inputs.some(pin=>equal(i,pin))),'Missing bound input pin')
 const times:Record<string,number|null>={start:p.start,calculated:p.start+p.compute,recorded:p.start+p.compute+p.record,
  desk:p.start+p.compute+p.record,[p.protocol.supplied+'.in']:p.pins.find(i=>i.id===p.bindings[p.needs[p.protocol.supplied]])!.at,
  [p.protocol.derived+'.in']:p.deliver===null?null:p.start+p.compute+p.record+p.deliver}
 for(const e of h.events){
  if(Object.hasOwn(times,e.id))requireThat(times[e.id]!==null&&e.at===times[e.id],'Recorded timing disagrees with declared schedule')
  if(['start','calculated','recorded','desk'].includes(e.id))requireThat(e.call===p.calls[0].id,'Recorded call disagreement')
 }
}

export function stepRun(value:RunState):RunState {
 const s=copy(value)
 validateInput({format,plan:s.plan,commands:s.commands})
 validateHistory(s.history)
 bindRecordedPlan(s.plan,s.history,s.commands)
 requireThat(typeof s.done==='boolean'&&(!s.done||(s.history.complete&&s.history.through===s.plan.through&&!candidates(s).some(t=>t.at<=s.plan.through))),'Invalid run completion')
 if(s.done)return s
 const next=candidates(s)[0]
 if(!next||next.at>s.plan.through){s.history.through=s.plan.through;s.history.complete=true;s.done=true}
 else{
  requireThat(next.at>=s.history.through,'Scheduled work precedes restored prefix')
  const at=next.at;s.history.through=at
  let count=0
  for(let task=candidates(s)[0];task&&task.at===at;task=candidates(s)[0]){
   requireThat(++count<=32,'Exceeded bounded inbox work');perform(s,task)
  }
  s.history.complete=true
  s.done=at===s.plan.through
 }
 if(s.done&&s.commands.length===2)requireThat(s.history.events.some(e=>e.id==='correct'),'Correction target unavailable')
 validateHistory(s.history)
 return s
}
export function simulate(value:SimulationInput):{format:string;history:History} {
 let state=createRun(value)
 while(!state.done)state=stepRun(state)
 return {format,history:state.history}
}
export function appendCorrection(value:History,command:Correction):History {
 const h=validateHistory(value)
 requireThat(h.protocol.type==='inbox/1','Observed history has no command capability')
 validateCorrection(h.protocol,command)
 requireThat(command.at>=h.through&&!h.events.some(e=>e.id==='correct')&&!h.inputs.some(i=>i.id==='amend'),'Correction must append once beyond confirmed coverage')
 const target=h.events.find(e=>e.id===command.target)
 requireThat(target,'Missing correction target')
 h.inputs.push({id:'amend',...copy(command)})
 h.commands=[...(h.commands??[]),copy(command)]
 append(h,'correct',command.at,target.effective,[target.id,'amend'],{target:target.id})
 h.through=command.at
 return validateHistory(h)
}

// Bounded delivery intervention. A different rule/start/recording is a different
// experiment and cannot silently inherit decisions from this branch.
export function forkRun(plan:Plan,prefix:History,change:{branch:string;deliver:number|null}):RunState {
 const old=validateHistory(prefix)
 requireThat(old.protocol.type==='inbox/1'&&old.trial===plan.trial&&old.branch===plan.branch&&old.subject===plan.subject&&equal(old.protocol,plan.protocol),'Fork basis mismatch')
 requireThat(text(change.branch)&&change.branch!==old.branch&&(change.deliver===null||integer(change.deliver))&&Object.keys(change).every(k=>['branch','deliver'].includes(k)),'Invalid delivery intervention')
 requireThat(!old.events.some(e=>e.id===plan.protocol.derived+'.in'||e.id==='correct')&&old.through<plan.through,'Fork must precede delivery and correction')
 const desk=old.events.find(e=>e.id==='desk')
 requireThat(!desk||change.deliver===null||desk.at+change.deliver>old.through,'Changed delivery would rewrite recorded past')
 bindRecordedPlan(plan,old,old.commands??[])
 const nextPlan=copy(plan);nextPlan.branch=change.branch;nextPlan.deliver=change.deliver
 const runCommands=(old.commands??[]).filter(c=>c.type==='run')
 const s=createRun({format,plan:nextPlan,commands:runCommands})
 const retained=restorePrefix(old,old.through)
 s.history.events=retained.events.map(e=>({...copy(e),branch:change.branch}))
 s.history.through=old.through;s.history.complete=false
 validateHistory(s.history)
 return s
}
