// T-022. A verified review is the entire catalogue. There is no effect port.
// A trace records actual inspections, independently of the proposal's planned route.
import {z} from 'zod'
import {Ref,findItem,findModel,key,pin,ref,type Link} from '../../projects/model.ts'
import {connections,gaps,problem,update as navigate,View,type Msg,type Project} from '../../projects/state.ts'
import type {Review} from '../review.ts'
import {allows} from './policy.ts'

const limit=128,queueLimit=8,byteLimit=256*1024
const name=z.string().min(1).max(4096)
const via=z.enum(['pointer','keyboard','assistant','control']).optional()
const origin={fromFocus:name.regex(/^[^\u0000-\u001f]+$/).optional(),via}
const offset=z.number().min(-1e6).max(1e6)
const patch=z.strictObject({x:offset,y:offset,zoom:z.number().min(.5).max(2),
  scrollY:offset.nonnegative(),focus:origin.fromFocus,layer:z.enum(['list','map'])}).partial()
const inspect=z.discriminatedUnion('type',[
  z.strictObject({type:z.enum(['visit','append']),key:name,...origin}),
  z.strictObject({type:z.literal('step'),step:name,...origin}),
  z.strictObject({type:z.enum(['overview','next']),...origin}),
  z.strictObject({type:z.enum(['back','cancel']),via}),
  z.strictObject({type:z.literal('keep'),ref:Ref,via}),
  z.strictObject({type:z.literal('view'),patch,via})
])
const cursor=z.number().int().min(0).max(limit)
const action=z.union([inspect,z.strictObject({type:z.literal('seek'),cursor}),
  z.strictObject({type:z.enum(['fork','discard','resume'])})])

export type Action=z.infer<typeof action>
type Inspection=z.infer<typeof inspect>
export type TraceEvent=Inspection & {title:string}
export type Choice={
  key:string,origin:Ref|null,ref:Ref,title:string,label:string,problem:string|null,
  direction:'step'|'out'|'in',kind:'step'|Link['kind'],input?:string
}
type Track={events:TraceEvent[],cursor:number}
export type Trace=Track & {
  review:Review,id:string,step:string|null,project:Project,queue:Choice[],
  original:Track|null,branch:boolean,error:string|null
}

// The reading position is separate from navigation and any conversation.
export const Display=z.strictObject({
  panel:z.enum(['sources','steps','trail','compare','queue','replay']),
  reading:z.boolean(),expanded:z.boolean(),scroll:z.number().min(0).max(1e6),
  focus:z.string().min(1).max(8192)
})
export type Display=z.infer<typeof Display>
export type Visit={trace:Trace,display:Display}

const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b)
const title=(review:Review,r:Ref)=>findItem(review.models,r)?.title??r.item
function stepRef(review:Review,step:string){
  if(!review.brief.steps.some(s=>s.id===step))throw Error('No such step in this review.')
  return ref(pin(review.models[0]),step)
}
export function begin(review:Review,step:string|null):Trace{
  const selection=step===null?null:stepRef(review,step)
  const view:View={...review.project.view,active:selection&&pin(review.models[0]),selection,layer:'list'}
  const project:Project={...review.project,view,trail:[]}
  if(selection&&problem(project,review.models,selection))throw Error('The opening step is unavailable.')
  return {review,id:review.id,step,project,queue:[],events:[],cursor:0,original:null,branch:false,error:null}
}

// connections already checks each pin once. Only records with actual
// support to resolve need a second pass through the dependency graph.
function support(t:Trace,target:Ref){
  const model=findModel(t.review.models,target)
  const item=model?.items.find(i=>i.id===target.item)
  if(model&&item&&item.basis!=='derived'&&item.basis!=='unknown'&&!item.requires?.length&&
    !model.links.some(l=>l.from===target.item&&l.kind!=='relation'))return null
  return gaps(t.project,t.review.models,target)[0]??null
}
function available(t:Trace,target:Ref){
  return problem(t.project,t.review.models,target)??support(t,target)
}

// Identity includes the precise incoming or outgoing relation, even for repeated titles.
function at(t:Trace,source:Ref|null):Choice[]{
  const {id,review,project}=t
  if(!source)return review.brief.steps.map((step,i)=>({
    key:JSON.stringify([id,'step',step.id]),origin:null,ref:stepRef(review,step.id),
    direction:'step',kind:'step',title:step.title,label:'Step '+(i+1),problem:null
  }))
  return connections(project,review.models,source).map(({link,ref:target,direction,problem})=>({
    key:JSON.stringify([id,key(source),direction,link.kind,link.input,link.label,key(target)]),
    origin:source,ref:target,title:title(review,target),direction,label:link.label,kind:link.kind,
    input:link.input,problem:problem??support(t,target)
  }))
}
export function choices(t:Trace):Choice[]{return at(t,t.project.view.selection)}

// Recover only the edge actually taken. A queued sibling need not have
// departed from the preceding trail entry. Branches carry their own prefix.
export function incoming(t:Trace):Choice|null{
  let r=begin(t.review,t.step)
  const stack:(Choice|null)[]=[]
  const lookup:Lookup=new Map()
  for(const event of t.events.slice(0,t.cursor)){
    switch(event.type){
      case 'visit':stack.push(resolve(r,r.project.view.selection,event.key,lookup));break
      case 'next':stack.push(r.queue[0]);break
      case 'back':stack.pop();break
      case 'step':case 'overview':stack.push(null);break
    }
    const {project,queue}=apply(r,event,lookup)
    r={...r,project,queue}
  }
  return stack.at(-1)??null
}
// Use one lookup per origin inside a synchronous reconstruction only.
type Lookup=Map<string,Choice[]>
function resolve(t:Trace,source:Ref|null,k:string,lookup?:Lookup){
  const id=source?key(source):''
  let options=lookup?.get(id)
  if(!options){
    options=at(t,source)
    lookup?.set(id,options)
  }
  const matches=options.filter(c=>c.key===k)
  if(matches.length!==1)throw Error('Choose one available link from this exact review and selection.')
  if(matches[0].problem)throw Error(matches[0].problem)
  return matches[0]
}

function move(t:Trace,message:Msg){
  const result=navigate(t.project,t.review.models,message)
  if(result.error)throw Error(result.error)
  return result.project
}

// One checked inspection. A queued sibling retains its own origin even after visiting another.
function apply(t:Trace,a:Inspection,lookup?:Lookup):{project:Project,queue:Choice[],title:string}{
  const {review,project,queue}=t
  const current=project.view.selection
  function visit(target:Ref,fromFocus?:string,rest=queue){
    return {project:move(t,{type:'select',ref:target,fromFocus}),queue:rest,title:title(review,target)}
  }
  switch(a.type){
    case 'overview':return {project:move(t,{type:'overview',fromFocus:a.fromFocus}),queue,title:review.brief.title}
    case 'step':{
      const target=stepRef(review,a.step)
      const issue=available(t,target)
      if(issue)throw Error(issue)
      return visit(target,a.fromFocus)
    }
    case 'back':{
      const previous=move(t,{type:'back'})
      const target=previous.view.selection
      return {project:previous,queue,title:target?title(review,target):review.brief.title}
    }
    case 'view':return {project:move(t,{type:'view',patch:a.patch}),queue,title:'Adjust view'}
    case 'keep':{
      const kept=project.kept.some(r=>key(r)===key(a.ref))
      if(!kept&&!same(current,a.ref)&&!choices(t).some(c=>!c.problem&&key(c.ref)===key(a.ref)))
        throw Error('Only the selection and connected records can be kept.')
      const issue=available(t,a.ref)
      if(issue)throw Error(issue)
      return {project:move(t,{type:kept?'unkeep':'keep',ref:a.ref}),queue,
        title:(kept?'Remove · ':'Keep · ')+title(review,a.ref)}
    }
    case 'visit':case 'append':{
      const choice=resolve(t,current,a.key,lookup)
      if(a.type==='visit')return visit(choice.ref,a.fromFocus)
      if(queue.some(c=>c.key===a.key))throw Error('That inspection is already queued.')
      if(queue.length&&!same(queue[0].origin,current))throw Error('Finish or cancel the queue before changing its origin.')
      return {project,queue:[...queue,choice],title:'Queue · '+choice.title}
    }
    case 'next':{
      const [head,...rest]=queue
      if(!head)throw Error('The queue is empty.')
      const choice=resolve(t,head.origin,head.key,lookup)
      if(!same(choice,head))throw Error('The queued inspection changed. Cancel it and choose again.')
      return visit(choice.ref,a.fromFocus,rest)
    }
    case 'cancel':
      if(!queue.length)throw Error('The queue is empty.')
      return {project,queue:[],title:'Cancel queue'}
  }
}

function record(t:Trace,a:Inspection,lookup?:Lookup):Trace{
  const last=t.events.at(-1)
  const merge=a.type==='view'&&last?.type==='view'&&last.via===a.via&&t.cursor!==(t.original?.cursor??0)
  const kind=a.type==='append'||a.type==='view'?a.type:'navigate'
  // A pending queue must always leave space for an explicit cancellation.
  const pending=a.type==='append'||(t.queue.length>0&&a.type!=='cancel'&&!(a.type==='next'&&t.queue.length===1))
  const room=t.events.length<limit-Number(pending)
  const tip=t.cursor===t.events.length
  if(!allows(true,tip?'tip':'past',kind,room,t.queue.length<queueLimit,merge)){
    if(!tip)throw Error('Resume the trace or start a branch before changing this visit.')
    if(kind==='append'&&t.queue.length>=queueLimit)throw Error('Queue at most eight inspections.')
    throw Error('Trace limit reached. Copy your place or rewind and branch. Cancel any pending queue.')
  }
  const result=apply(t,a,lookup)
  const event=merge?{...a,patch:{...last.patch,...a.patch},title:result.title}:{...a,title:result.title}
  const events=[...(merge?t.events.slice(0,-1):t.events),event]
  return {...t,project:result.project,queue:result.queue,events,cursor:events.length,error:null}
}

function replay(t:Trace,track:Track,n:number,original:Track|null):Trace{
  if(n>track.events.length)throw Error('Choose an existing trace position.')
  const lookup:Lookup=new Map()
  let r=begin(t.review,t.step)
  for(const event of track.events.slice(0,n)){
    const {title:_,...a}=event
    const {project,queue}=apply(r,a,lookup)
    r={...r,project,queue}
  }
  return {...r,events:track.events,cursor:n,original,branch:original!==null}
}

export function update(t:Trace,input:Action):Trace{
  try{
    if(t.review.id!==t.id)throw Error('The review changed. Reopen Trace.')
    const parsed=action.safeParse(input)
    if(!parsed.success)throw Error('That inspection is unavailable.')
    const a=parsed.data
    switch(a.type){
      case 'seek':return replay(t,t,a.cursor,t.original)
      case 'resume':return replay(t,t,t.events.length,t.original)
      case 'fork':
        if(t.original)throw Error('Discard the current branch before starting another.')
        return {...t,events:t.events.slice(0,t.cursor),original:{events:t.events,cursor:t.cursor},branch:true,error:null}
      case 'discard':
        if(!t.original)throw Error('There is no branch to discard.')
        return replay(t,t.original,t.original.cursor,null)
      default:return record(t,a)
    }
  }catch(reason){
    return {...t,error:reason instanceof Error?reason.message:'Cannot inspect that record.'}
  }
}

// Never infer Kept from the trail. Verify the visible projection and the entire
// future of both tracks by rebuilding from the host's verified review.
const track=z.strictObject({events:z.array(z.unknown()).max(limit),cursor})
const place=track.extend({format:z.literal('multiverse.trace/1'),app:name,review:z.string().regex(/^[0-9a-f]{64}$/),
  step:name.nullable(),original:track.nullable(),view:View,kept:Ref.array().max(limit)})
function checkBytes(raw:string){
  if(typeof raw!=='string'||raw.length>byteLimit||new TextEncoder().encode(raw).length>byteLimit)
    throw Error('Use a trace place no larger than 256 KiB.')
}
export function savePlace(t:Trace):string{
  const {review,id,step,events,cursor,original,project}=t
  const raw=JSON.stringify({format:'multiverse.trace/1',app:review.brief.id,review:id,step,events,cursor,original,
    view:project.view,kept:project.kept})
  checkBytes(raw)
  return raw
}

function rebuild(seed:Trace,source:z.infer<typeof track>,original:Track|null){
  const lookup:Lookup=new Map()
  let t={...seed,original,branch:!!original}
  for(const event of source.events){
    if(!event||typeof event!=='object'||!('title' in event))throw Error('Invalid inspection event.')
    const {title,...input}=event
    const a=inspect.safeParse(input)
    if(!a.success)throw Error('This place contains an unknown inspection.')
    t=record(t,a.data,lookup)
    if(t.events.at(-1)!.title!==title)throw Error('A recorded target changed.')
  }
  if(t.events.length!==source.events.length||original&&!same(t.events.slice(0,original.cursor),original.events.slice(0,original.cursor)))
    throw Error('The branch history changed.')
  return source.cursor===t.cursor?t:replay(t,t,source.cursor,original)
}

export function openPlace(review:Review,step:string|null,raw:string,isolated=true):Trace{
  if(!allows(isolated,'tip','replay',false,false,false))throw Error('Trace requires isolated inspection before opening a place.')
  checkBytes(raw)
  let input:unknown
  try{input=JSON.parse(raw)}catch{throw Error('Use a complete JSON place copied from Trace.')}
  const data=place.safeParse(input)
  if(!data.success)throw Error('Invalid or unsupported trace place.')
  const p=data.data
  if(p.review!==review.id||p.app!==review.brief.id||p.step!==step)
    throw Error('Open this place from the same review and original step.')
  const seed=begin(review,step)
  const saved=p.original&&rebuild(seed,p.original,null)
  const t=rebuild(seed,p,saved&&{events:saved.events,cursor:saved.cursor})
  if(!same(t.project.view,p.view)||!same(t.project.kept,p.kept))throw Error('The saved view or kept records changed.')
  return t
}
