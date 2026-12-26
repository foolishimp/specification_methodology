import {cutoffMinute} from '../../time.ts'
import type {Application, BoundChannel, Catalogue, CompileInput, Inputs, Link, Publication} from './types.ts'

const format='multiverse.g7-flow/3'
function requireThat(ok:unknown,reason:string):asserts ok {
  if(!ok)throw new Error('Model binding: '+reason)
}
function object(value:unknown):asserts value is Record<string,unknown> {
  requireThat(value!==null&&typeof value==='object'&&!Array.isArray(value),'expected an object')
}
function text(value:unknown):asserts value is string {
  requireThat(typeof value==='string'&&value.trim().length>0,'expected a nonempty identity')
}
function list(value:unknown):asserts value is unknown[] {
  requireThat(Array.isArray(value),'expected a list')
}
function names(value:unknown):asserts value is string[] {
  list(value);value.forEach(text)
  requireThat(new Set(value).size===value.length,'ambiguous identity or role')
}
function integer(value:unknown,label:string){
  requireThat(Number.isSafeInteger(value),label+' must be an integer')
}
function duration(value:number,label:string){integer(value,label);requireThat(value>=0,label+' is negative')}
function keys(value:unknown,allowed:string[]){
  object(value)
  requireThat(Object.keys(value).every(k=>allowed.includes(k)),'undeclared field: '+Object.keys(value).filter(k=>!allowed.includes(k)).join(', '))
}
function one<T>(values:T[],label:string):T {
  requireThat(values.length===1,'missing or ambiguous '+label)
  return values[0]
}
function uniqueIds(values:{id:string}[]){list(values);names(values.map(v=>{object(v);text(v.id);return v.id}))}
function publication(value:Publication|Catalogue){
  object(value);text(value.id);text(value.owner)
  if('format' in value){
    requireThat(value.format==='multiverse.model/1','unsupported catalogue format')
    const p=value as Catalogue
    // Original catalogue evidence and labels stay data; no typed links are inferred.
    for(const key of ['camera','viewport','application','transport','stack','weights'])
      requireThat(!(key in p),'consumer dependency in provider: '+key)
    text(p.revision);list(p.items);uniqueIds(p.items);list(p.links)
    return
  }
  const p=value as Publication
  keys(p,['id','owner','unit','definitions','links','policies'])
  text(p.unit);names(p.definitions);list(p.links)
  const roles=new Set<string>()
  for(const e of p.links){
    keys(e,['from','type','to','role']);text(e.from);text(e.to)
    requireThat(['part','realisation','producer','consumer','owner','rule','input'].includes(e.type),'unknown link type')
    requireThat(p.definitions.includes(e.from),'link source is not declared: '+e.from)
    if(e.type==='input'){
      text(e.role);const key=JSON.stringify([e.from,e.role])
      requireThat(!roles.has(key),'ambiguous input role '+e.role);roles.add(key)
    }else requireThat(!('role' in e),'only input links carry roles')
  }
  if(p.policies){
    object(p.policies)
    for(const [id,policy] of Object.entries(p.policies)){
      requireThat(p.definitions.includes(id),'undeclared policy '+id)
      keys(policy,['mode','required']);names(policy.required)
      requireThat(['seal','wait'].includes(policy.mode)&&policy.required.length>0,'invalid policy')
    }
  }
}

/** Resolve only declared typed relationships. A label never supplies a dependency. */
function bind(publications:Publication[],a:Application,i:Inputs){
  keys(a,['id','stack','unit','weights','bindings','calls','references','calendar','clocks','mappings','standpoints','rules','rule','actors','channels','flow'])
  text(a.id);text(a.stack);text(a.unit);object(a.flow)
  const f=a.flow
  keys(f,['providers','decision','supplied','derived','inbox','argumentOrder','subject'])
  names(f.providers);names(f.argumentOrder)
  requireThat(f.providers.length>0&&f.argumentOrder.length>0,'empty providers or arguments')
  const selected=f.providers.map(id=>one(publications.filter(p=>p.id===id),'publication '+id))
  for(const p of selected)requireThat(p.unit===a.unit,'incompatible provider unit '+p.id)
  requireThat(a.unit==='minute','unsupported duration unit')
  const defining=(id:string)=>one(selected.filter(p=>p.definitions.includes(id)),'definition '+id)
  const edges=(node:string,type:string)=>defining(node).links.filter(e=>e.from===node&&e.type===type)
  const target=(node:string,type:string)=>one(edges(node,type),type+' for '+node).to
  const operands=(node:string)=>Object.fromEntries(edges(node,'input').map(e=>[e.role!,e.to]))
  const decision=defining(f.decision), needs=operands(f.decision)
  names([f.supplied,f.derived]);text(f.inbox);text(f.subject)
  requireThat(Object.keys(needs).length===2&&needs[f.supplied]&&needs[f.derived],'decision must declare both distinct slots')
  object(a.bindings)
  requireThat(Object.keys(a.bindings).length===2,'expected exactly two bindings')
  for(const slot of Object.values(needs)){defining(slot);text(a.bindings[slot])}
  uniqueIds(i.pins)
  for(const p of i.pins){keys(p,['id','at','actor','source']);integer(p.at,'pin time');text(p.actor);text(p.source)}
  const pin=(id:string)=>one(i.pins.filter(p=>p.id===id),'input pin '+id)
  const supplied=pin(a.bindings[needs[f.supplied]])
  const result=a.bindings[needs[f.derived]]
  const operation=target(result,'producer'), provider=defining(operation)
  const args=operands(operation)
  requireThat(Object.keys(args).length===f.argumentOrder.length&&f.argumentOrder.every(role=>Object.hasOwn(args,role)),'argument order does not cover operands')
  const orderedArgs=Object.fromEntries(f.argumentOrder.map(role=>[role,args[role]]))
  const orderedPins=[...f.argumentOrder.map(role=>pin(args[role])),supplied]
  requireThat(new Set(orderedPins.map(p=>p.id)).size===orderedPins.length&&orderedPins.length===i.pins.length,'ambiguous or unused pins')
  for(const role of f.argumentOrder){defining(args[role]);requireThat(pin(args[role]).at<=i.start,'operand unavailable at start: '+role)}

  object(a.rules);text(a.rule)
  const rule=a.rules[a.rule];text(rule)
  one(edges(f.decision,'rule').filter(e=>e.to===rule),'selected rule '+rule)
  defining(rule)
  const policy=decision.policies?.[rule]
  requireThat(policy,'selected rule has no policy declaration')
  requireThat(policy.required.every(role=>Object.hasOwn(needs,role)),'policy requires unknown role')

  uniqueIds(a.calls);requireThat(a.calls.length>0,'no performances selected')
  const calls=a.calls.map(call=>{
    keys(call,['id','definition'])
    requireThat(call.definition===operation,'call does not produce the bound result')
    return {...call,args:{...orderedArgs}}
  })
  uniqueIds(a.references)
  const owner=target(operation,'owner');defining(owner)
  for(const ref of a.references){
    keys(ref,['id','path','call']);names(ref.path)
    one(calls.filter(c=>c.id===ref.call),'referenced call '+ref.call)
    requireThat(ref.path.length===2,'unsupported reference path')
    const [parent,child]=ref.path
    const producerPath=parent===owner&&child===provider.id
    let consumerPath=false
    if(parent===decision.id){
      one(edges(f.decision,'part').filter(e=>e.to===child),'decision part '+child)
      const slot=one(edges(child,'input').filter(e=>e.role===f.derived),'derived slot on part '+child).to
      consumerPath=slot===needs[f.derived]&&a.bindings[slot]===result
    }
    requireThat(producerPath||consumerPath,'reference path does not reach the bound producer')
  }

  object(a.clocks);object(a.mappings);names(a.standpoints)
  requireThat(a.standpoints.includes(f.inbox),'inbox standpoint is absent')
  for(const clock of ['valuation','ledger','inbox','calendar'])requireThat(a.clocks[clock]==='utc-minute','missing or incompatible clock '+clock)
  requireThat(Object.values(a.clocks).every(c=>c==='utc-minute'),'unsupported clock mapping')
  for(const role of Object.keys(needs))requireThat(a.mappings[role]==='inbox','missing receipt mapping '+role)
  keys(a.calendar,['id','day','zone','deadline','readerZone']);Object.values(a.calendar).forEach(text)
  const cutoff=cutoffMinute(a.calendar.day,a.calendar.zone,a.calendar.deadline)
  // Validate the reader zone without interpreting it as another execution clock.
  new Intl.DateTimeFormat('en-GB',{timeZone:a.calendar.readerZone}).format(0)
  object(a.actors);Object.values(a.actors).forEach(text);object(a.channels)
  const channels:Record<string,BoundChannel>={}
  for(const [key,c] of Object.entries(a.channels)){
    keys(c,['kind','node','clock','source','visible']);text(c.kind);text(c.source);names(c.visible)
    requireThat(c.visible.every(role=>a.standpoints.includes(role)),'unknown channel standpoint')
    requireThat(Object.hasOwn(a.clocks,c.clock),'unmapped channel clock '+c.clock)
    const channelOwner=target(c.node,'owner');defining(channelOwner)
    const actor=a.actors[channelOwner];text(actor)
    const sources:Record<string,string>={provider:provider.id,supplied:supplied.source,rule,calendar:a.calendar.id}
    const source=Object.hasOwn(sources,c.source)?sources[c.source]:c.source
    requireThat(Object.hasOwn(sources,c.source)||c.kind==='correction','undeclared channel source')
    channels[key]={kind:c.kind,node:c.node,owner:channelOwner,actor,clock:c.clock,source,visible:[...c.visible]}
  }
  const kinds:Record<string,string>={start:'start',calculated:'calculated',recorded:'recorded',desk:'desk',
    [f.supplied+'.in']:'receipt',[f.derived+'.in']:'receipt',
    ['admit-'+f.supplied]:'admission',['admit-'+f.derived]:'admission',seal:'seal',close:'decision',ready:'decision',consume:'consume',packet:'packet',correct:'correction'}
  requireThat(Object.keys(channels).length===Object.keys(kinds).length,'missing or additional protocol channel')
  for(const [key,kind] of Object.entries(kinds))requireThat(channels[key]?.kind===kind,'missing or incompatible channel '+key)
  for(const role of Object.keys(needs))requireThat(channels[role+'.in'].clock===a.mappings[role],'receipt mapping disagrees with channel')

  keys(a.weights,['id','latency','cost']);text(a.weights.id)
  for(const w of [a.weights.latency,a.weights.cost])requireThat(Number.isFinite(w)&&w>=0,'invalid preference')
  requireThat(a.weights.latency+a.weights.cost===100,'weights must total 100')
  const links:Link[]=provider.links.filter(e=>(e.from===operation&&e.type==='part')||(e.from===result&&e.type==='producer'))
  for(const e of links)defining(e.to)
  const protocol={type:'inbox/1',operation,links,args:orderedArgs,argumentOrder:f.argumentOrder,
    supplied:f.supplied,derived:f.derived,needs,bindings:a.bindings,scope:f.inbox,
    policy:{id:rule,...policy},channels,roles:a.standpoints,clocks:a.clocks,calendar:a.calendar,pins:orderedPins}
  return {trial:i.run+'/'+rule,branch:i.branch,subject:i.subject,calendar:a.calendar,cutoff,
    clocks:a.clocks,mappings:a.mappings,unit:a.unit,rule,roles:a.standpoints,protocol,
    stack:a.stack,weights:a.weights,bindings:a.bindings,needs,calls,references:a.references,pins:orderedPins,
    start:i.start,compute:i.compute,record:i.record,deliver:i.deliver,through:i.through,
    queue:{...i.queue,restore:i.restore},costMinutes:calls.length*i.compute}
}

/** No I/O or oracle dependency; all identities, policies and values come from input. */
export function compile(value:unknown){
  keys(value,['format','publications','application','inputs'])
  const x=value as CompileInput
  requireThat(x.format===format,'unsupported format')
  list(x.publications)
  x.publications.forEach(publication)
  names(x.publications.map(p=>'revision' in p?p.id+'@'+p.revision:p.id))
  if(x.application===null&&x.inputs===null)
    return {format,plan:structuredClone({publications:x.publications})}
  requireThat(x.application!==null&&x.inputs!==null,'application and inputs must be paired')
  requireThat(x.publications.every(p=>!('format' in p)),'catalogues support inspection only')
  object(x.application);object(x.inputs)
  const i=x.inputs
  keys(i,['branch','subject','through','queue','pins','run','start','compute','record','deliver','restore','trial'])
  for(const s of [i.branch,i.subject,i.run])text(s)
  integer(i.start,'start');integer(i.through,'horizon')
  requireThat(i.through>=i.start,'horizon precedes start')
  duration(i.compute,'compute');duration(i.record,'record');duration(i.restore,'queue restoration')
  if(i.deliver!==null)duration(i.deliver,'delivery')
  keys(i.queue,['clock','unit','source']);text(i.queue.clock);text(i.queue.source)
  requireThat(i.queue.unit==='ms','unsupported queue unit')
  requireThat(i.subject===x.application.flow?.subject,'subject differs from application flow')
  return {format,plan:structuredClone(bind(x.publications as Publication[],x.application,i))}
}
