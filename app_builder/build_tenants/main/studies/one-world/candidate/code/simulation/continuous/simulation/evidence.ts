import {cutoffMinute} from '../../time.ts'
import {copy,equal,integer,requireThat,text} from './types.ts'
import type {Event,History,InputState,Protocol} from './types.ts'

export function knownAt(e:Event,role:string):number|null {
 if(role==='record')return e.at
 if(!e.visible.includes(role))return null
 return e.known&&Object.hasOwn(e.known,role)?e.known[role]:e.at
}
export function visibleAt(e:Event,role:string,position:number,known:number) {
 const at=knownAt(e,role)
 return e.at<=position&&at!==null&&at<=known
}
export function inboxState(p:Protocol,events:Event[],at:number) {
 const roles=[p.supplied,p.derived]
 const receipts=events.filter(e=>e.kind==='receipt'&&roles.includes(e.role!)&&visibleAt(e,p.scope,at,at))
 const admissions=events.filter(e=>e.kind==='admission'&&roles.includes(e.role!)&&visibleAt(e,p.scope,at,at))
 const ready=p.policy.required.every(role=>admissions.some(e=>e.role===role))
 const inputs:Record<string,InputState>=Object.fromEntries(roles.map(role=>[role,{
  required:p.policy.required.includes(role),available:receipts.some(e=>e.role===role),
  admitted:admissions.some(e=>e.role===role),consumed:ready&&p.policy.required.includes(role)
 }]))
 const pairs=receipts.flatMap(e=>[e.id,...admissions.filter(a=>a.role===e.role).map(a=>a.id)])
 return {ready,inputs,receipts,admissions,pairs}
}
export function validateProtocol(p:Protocol) {
 requireThat(p?.type==='inbox/1','Unsupported executable protocol')
 requireThat(text(p.operation)&&text(p.scope)&&Array.isArray(p.roles)&&p.roles.includes(p.scope),'Invalid protocol scope')
 requireThat(text(p.supplied)&&text(p.derived)&&p.supplied!==p.derived,'Invalid input roles')
 requireThat(['seal','wait'].includes(p.policy?.mode)&&text(p.policy?.id),'Missing policy declaration')
 const roles=[p.supplied,p.derived]
 requireThat(Array.isArray(p.policy.required)&&p.policy.required.length>0&&new Set(p.policy.required).size===p.policy.required.length&&p.policy.required.every(r=>roles.includes(r)),'Invalid required roles')
 requireThat(p.clocks&&Object.values(p.clocks).every(c=>c==='utc-minute'),'Missing authorised clock mapping')
 requireThat(p.calendar&&integer(cutoffMinute(p.calendar.day,p.calendar.zone,p.calendar.deadline)),'Invalid calendar')
 requireThat(Array.isArray(p.pins)&&Array.isArray(p.argumentOrder)&&p.argumentOrder.length>0,'Missing pinned arguments')
 requireThat(new Set(p.argumentOrder).size===p.argumentOrder.length,'Duplicate argument')
 requireThat(p.argumentOrder.every(role=>p.pins.some(pin=>pin.id===p.args[role])),'Unbound argument')
 requireThat(roles.every(r=>text(p.needs?.[r])&&text(p.bindings?.[p.needs[r]])),'Unbound decision role')
 requireThat(p.pins.some(pin=>pin.id===p.bindings[p.needs[p.supplied]]),'Missing supplied pin')
 const kinds:Record<string,string>={start:'start',calculated:'calculated',recorded:'recorded',desk:'desk',seal:'seal',close:'decision',ready:'decision',consume:'consume',packet:'packet',correct:'correction'}
 for(const r of roles){kinds[r+'.in']='receipt';kinds['admit-'+r]='admission'}
 for(const [id,kind] of Object.entries(kinds)){
  const c=p.channels?.[id]
  requireThat(c&&c.kind===kind&&text(c.actor)&&text(c.source)&&text(c.node)&&text(c.owner)&&Object.hasOwn(p.clocks,c.clock),'Invalid channel '+id)
  requireThat(Array.isArray(c.visible)&&new Set(c.visible).size===c.visible.length&&c.visible.every(r=>p.roles.includes(r)),'Invalid channel audience')
  if(['receipt','admission','decision','seal','consume','packet'].includes(kind))requireThat(c.visible.includes(p.scope),'Inbox channel cannot hide its own evidence')
  if(['admission','decision','consume','packet'].includes(kind))requireThat(c.source===p.policy.id,'Rule channel mismatch')
 }
 requireThat(p.channels.seal.source===p.calendar.id,'Calendar channel mismatch')
 requireThat(p.channels[p.supplied+'.in'].source===p.pins.find(pin=>pin.id===p.bindings[p.needs[p.supplied]])?.source,'Supplied source mismatch')
 requireThat(Array.isArray(p.links)&&p.links.some(l=>l.type==='producer'&&l.from===p.bindings[p.needs[p.derived]]&&l.to===p.operation),'Missing producer link')
}

// Validates supplied facts only. This never schedules, fills a gap or reconstructs a seal.
export function validateHistory(value:History):History {
 const h=copy(value)
 requireThat(h&&text(h.subject)&&text(h.branch)&&text(h.trial)&&integer(h.through)&&typeof h.complete==='boolean','Invalid history identity/horizon')
 requireThat(Array.isArray(h.inputs)&&Array.isArray(h.events)&&Array.isArray(h.roles)&&new Set(h.roles).size===h.roles.length,'Invalid history collections')
 requireThat(['inbox/1','observed/1'].includes(h.protocol?.type),'Unsupported history protocol')
 const p=h.protocol.type==='inbox/1'?h.protocol:null
 if(p){
  validateProtocol(p)
  requireThat(equal(h.clocks,p.clocks)&&equal(h.calendar,p.calendar)&&equal(h.roles,p.roles)&&h.rule===p.policy.id,'History declaration disagreement')
 }
 const seen=new Map<string,PinLike>(),prior:Event[]=[]
 for(const pin of h.inputs){
  requireThat(text(pin.id)&&integer(pin.at)&&!seen.has(pin.id),'Invalid or duplicate input')
  seen.set(pin.id,pin)
 }
 let at=0
 for(const e of h.events){
  requireThat(text(e.id)&&!seen.has(e.id)&&e.order===prior.length+1,'Invalid event identity/order')
  requireThat(e.subject===h.subject&&e.branch===h.branch,'Crossed subject/branch')
  requireThat(integer(e.at)&&integer(e.effective)&&e.at>=at&&e.at<=h.through,'Invalid temporal order')
  requireThat(text(e.kind)&&text(e.actor)&&text(e.source)&&text(e.clock)&&Object.hasOwn(h.clocks,e.clock),'Missing event clock/source')
  requireThat(Array.isArray(e.causes)&&e.causes.length>0&&new Set(e.causes).size===e.causes.length,'Invalid causes')
  for(const cause of e.causes){
   const parent=seen.get(cause)
   requireThat(parent&&parent.at<=e.at,'Missing or future cause: '+cause)
   if(parent.clock&&parent.clock!==e.clock)requireThat(h.clocks[parent.clock]==='utc-minute'&&h.clocks[e.clock]==='utc-minute','Missing authorised cross-clock mapping')
  }
  requireThat(Array.isArray(e.visible)&&new Set(e.visible).size===e.visible.length&&e.visible.every(r=>h.roles.includes(r)),'Invalid event audience')
  if(e.known)for(const [role,n] of Object.entries(e.known))requireThat(h.roles.includes(role)&&e.visible.includes(role)&&(n===null||(integer(n)&&n>=e.at)),'Invalid knowledge time')
  if(p)validateInboxEvent(h,p,e,prior)
  seen.set(e.id,e);prior.push(e);at=e.at
 }
 return h
}
type PinLike={id:string;at:number;clock?:string}
function validateInboxEvent(h:History,p:Protocol,e:Event,prior:Event[]) {
 const c=p.channels[e.id]
 requireThat(c&&e.kind===c.kind&&e.clock===c.clock&&e.actor===c.actor&&e.source===c.source&&equal(e.visible,c.visible)&&!e.known,'Event channel disagreement')
 const find=(id:string)=>prior.find(v=>v.id===id)
 const causes=(ids:string[])=>requireThat(equal(e.causes,ids),'Invalid typed causes for '+e.id)
 const role=e.id.endsWith('.in')?e.id.slice(0,-3):e.id.startsWith('admit-')?e.id.slice(6):undefined
 const cutoff=cutoffMinute(p.calendar.day,p.calendar.zone,p.calendar.deadline)
 switch(e.kind){
  case 'start':
   causes([...p.argumentOrder.map(r=>p.args[r]),'run']);requireThat(text(e.call)&&e.effective===e.at,'Invalid call start');break
  case 'calculated':case 'recorded':case 'desk':{
   const previous={calculated:'start',recorded:'calculated',desk:'recorded'}[e.kind]
   causes([previous]);requireThat(e.call===find('start')?.call&&e.effective===find('start')?.effective,'Invalid work identity/effective time');break
  }
  case 'receipt':
   requireThat(e.role===role,'Receipt role mismatch')
   if(role===p.supplied)requireThat(!prior.some(v=>v.role===p.derived&&v.kind==='receipt'&&v.at===e.at),'Supplied receipt must precede derived receipt on a tie')
   causes(role===p.supplied?[p.bindings[p.needs[p.supplied]]]:['desk'])
   requireThat(e.effective===(role===p.supplied?h.inputs.find(i=>i.id===e.causes[0])?.at:find('desk')?.effective),'Invalid receipt effective time')
   requireThat(!find('seal')||e.at>cutoff,'Receipt arrived before existing seal in wrong order');break
  case 'admission':
   requireThat(e.role===role&&e.effective===e.at,'Admission role mismatch');causes([role+'.in',p.policy.id])
   requireThat(!!find(role+'.in')&&find(role+'.in')!.at===e.at,'Admission requires actual receipt')
   requireThat(p.policy.mode==='wait'||(!find('seal')&&e.at<=cutoff),'Late admission after seal');break
  case 'seal':{
   requireThat(p.policy.mode==='seal'&&e.at===cutoff&&e.effective===cutoff&&e.scope===p.scope,'Invalid seal')
   causes(['run',p.calendar.id,...inboxState(p,prior,e.at).receipts.map(r=>r.id)]);break
  }
  case 'consume':case 'decision':{
   const evidence=inboxState(p,prior,e.at)
   requireThat(e.at>=cutoff&&e.effective===e.at,'Decision before cutoff')
   const boundary=p.policy.mode==='seal'?'seal':'run'
   if(p.policy.mode==='seal'){
    requireThat(e.at===cutoff,'Hard decision outside cutoff')
    if(!find('seal')){
     requireThat(!h.complete&&e.kind==='decision'&&e.id==='close'&&e.state==='blocked'&&e.rule===p.policy.id&&!evidence.ready&&equal(e.inputs,evidence.inputs),'Missing seal for hard decision')
     causes([p.policy.id,...evidence.pairs])
     return // A partial imported assertion, not an established exclusion.
    }
   }
   const basis=[p.policy.id,...evidence.pairs,boundary]
   if(e.kind==='consume'){
    requireThat(evidence.ready&&equal(e.roles,p.policy.required),'Consumption without all required admissions');causes(basis)
   }else{
    const expected=evidence.ready?'ready':p.policy.mode==='seal'?'blocked':'waiting'
    requireThat(e.rule===p.policy.id&&e.state===expected&&equal(e.inputs,evidence.inputs),'Decision evidence disagreement')
    requireThat(e.id==='close'?e.at===cutoff:p.policy.mode==='wait'&&find('close')?.state==='waiting'&&evidence.ready,'Invalid decision transition')
    causes([...basis,...(evidence.ready?['consume']:[])])
   }break
  }
  case 'packet':{
   const decision=prior.find(v=>v.kind==='decision'&&v.state==='ready')
   requireThat(decision&&find('consume')&&e.at===decision.at&&e.effective===e.at,'Packet lacks readiness/consumption')
   causes([decision.id,'consume']);break
  }
  case 'correction':{
   const target=find(e.target!)
   requireThat(target&&e.effective===target.effective&&e.at>=target.at,'Invalid correction target/effective time')
   const amend=h.inputs.find(i=>i.id==='amend')
   requireThat(amend&&amend.type==='correct'&&amend.at===e.at&&amend.target===e.target&&amend.source===e.source,'Missing amendment input')
   causes([target.id,'amend']);break
  }
  default:throw Error('Unsupported inbox event')
 }
}

export function restorePrefix(value:History,position:number):History {
 const h=validateHistory(value)
 requireThat(integer(position)&&position<=h.through,'Position outside recorded coverage')
 h.events=h.events.filter(e=>e.at<=position)
 h.inputs=h.inputs.filter(i=>i.at<=position)
 if(h.commands)h.commands=h.commands.filter(c=>c.type==='run'||c.at<=position)
 h.through=position;h.complete=false
 return validateHistory(h)
}
export function replay(value:History,question:{position:number;known:number;role:string}) {
 const h=validateHistory(value),{position,known,role}=question
 requireThat(integer(position)&&position<=h.through&&integer(known)&&known<=position&&h.roles.includes(role),'Invalid replay position/role/knowledge')
 const selected=h.events.filter(e=>visibleAt(e,role,position,known))
 const visibleIds=new Set(selected.map(e=>e.id))
 const events=selected.map(e=>{
  if(role==='record')return copy(e)
  const {order:_order,known:_known,call:_call,...fact}=copy(e)
  fact.causes=fact.causes.filter(id=>visibleIds.has(id))
  return fact
 })
 const recorded=selected.filter(e=>e.kind==='decision').at(-1)
 const supported=recorded&&!(h.protocol.type==='inbox/1'&&h.protocol.policy.mode==='seal'&&!h.events.some(e=>e.kind==='seal'&&e.order<recorded.order))
 const decision=supported?{state:recorded.state!,support:'established' as const,id:recorded.id,inputs:copy(recorded.inputs)}:
  {state:'unresolved',support:'unresolved' as const,...(recorded?{id:recorded.id,recordedState:recorded.state,missing:['seal']}: {})}
 return {subject:h.subject,trial:h.trial,branch:h.branch,position,known,role,events,decision}
}
