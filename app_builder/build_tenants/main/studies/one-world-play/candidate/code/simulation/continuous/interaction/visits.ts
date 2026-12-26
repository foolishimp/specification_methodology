import { record, text, finite, oneOf, question, json, clone, equal, cameras, perspectives } from './value.ts'
import type { Question, Camera, Perspective, Json } from './value.ts'

export type Edge = {id:string;from:string;to:string;type:string}
export type Viewport = {x:number;y:number;zoom:number}
export type Place = {
  question:Question;selection:string;focus:string;camera:Camera;perspective:Perspective;
  viewport:Viewport;path:Edge[];panels:string[];scroll:number;kept:string[];layer:string
}
export type Origin = {project:string;revision:string;visit:string}
export type Coordinate = 'subject'|'time'
export type LinkMode = 'linked'|'pinned'|'local'
export type Request = {id:string;caller:string;grant:string}
export type Grant = {id:string;caller:string;active:boolean;subject:string;trial:string|null;branch:string|null;role:string}
export type Pending = {session:string;pane:string;generation:number;request:Request;grant:Grant;question:Question}
export type Answer = {question:Question;confirmed:{through:number|null;complete:boolean}|null;facts?:Json[];[key:string]:unknown}
export type Pane = {
  id:string;group:string;detached:boolean;subjectMode:LinkMode;timeMode:LinkMode;
  place:Place;back:Place[];generation:number;pending:Pending|null;answer:Answer|null;
  freshness:'unknown'|'confirmed';highWater:{identity:string;through:number}[]
}
export type Layout = {
  format:'multiverse.visits/1';session:string;origin:Origin;active:string;paused:true;
  panes:Pane[];usedRequests:string[];usedPanes:string[]
}
export type VisitAction =
  | {type:'split';pane:string;id:string}
  | {type:'activate'|'close'|'detach'|'back';pane:string}
  | {type:'mode';pane:string;coordinate:Coordinate;mode:LinkMode;from?:string}
  | {type:'camera';pane:string;camera:Camera}
  | {type:'perspective';pane:string;perspective:Perspective}
  | {type:'viewport';pane:string;viewport:Viewport}
  | {type:'presentation';pane:string;patch:Partial<Pick<Place,'panels'|'scroll'|'kept'|'layer'>>}
  | {type:'focus';pane:string;focus:string}
  | {type:'select';pane:string;selection:string;focus:string}
  | {type:'follow';pane:string;edge:Edge;focus:string;perspective?:Perspective}
  | {type:'seek';pane:string;time:Pick<Question,'position'|'effective'|'known'>}
  | {type:'subject';pane:string;subject:Pick<Question,'subject'|'trial'|'branch'|'role'>}

function strings(x:unknown): asserts x is string[] {
  if (!Array.isArray(x)) throw Error('Expected list'); x.forEach(text)
}
function viewport(x:unknown): asserts x is Viewport {
  record(x);finite(x.x);finite(x.y);finite(x.zoom)
  if(x.zoom<=0)throw Error('Zoom must be positive')
}
function edge(x:unknown): asserts x is Edge {
  record(x);text(x.id);text(x.from);text(x.to);text(x.type)
}
function origin(x:unknown): asserts x is Origin {
  record(x);text(x.project);text(x.revision);text(x.visit)
  if(Object.keys(x).length!==3)throw Error('Origin must contain references only')
}
/** Validates and copies declared view fields; never persists arbitrary extensions. */
export function createPlace(input:unknown):Place {
  json(input);record(input);question(input.question);text(input.selection);text(input.focus)
  oneOf(input.camera,cameras);oneOf(input.perspective,perspectives);viewport(input.viewport)
  strings(input.panels);strings(input.kept);finite(input.scroll);text(input.layer)
  if(!Array.isArray(input.path))throw Error('Expected incoming path')
  input.path.forEach(edge)
  const path=input.path as Edge[]
  for(let i=1;i<path.length;i++)if(path[i-1].to!==path[i].from)throw Error('Broken incoming path')
  if(path.length && path.at(-1)!.to!==input.selection)throw Error('Path does not reach selection')
  return clone({question:input.question,selection:input.selection,focus:input.focus,camera:input.camera,
    perspective:input.perspective,viewport:{x:input.viewport.x,y:input.viewport.y,zoom:input.viewport.zoom},
    path:path.map(e=>({id:e.id,from:e.from,to:e.to,type:e.type})),panels:input.panels,scroll:input.scroll,kept:input.kept,layer:input.layer})
}
function newPane(id:string,place:Place,group=id):Pane {
  return {id,group,place:clone(place),detached:false,subjectMode:'linked',timeMode:'linked',back:[],
    generation:0,pending:null,answer:null,freshness:'unknown',highWater:[]}
}
export function createLayout(input:{session:string;origin:Origin;pane:string;place:Place}):Layout {
  text(input.session);origin(input.origin);text(input.pane)
  return {format:'multiverse.visits/1',session:input.session,origin:clone(input.origin),active:input.pane,
    paused:true,panes:[newPane(input.pane,createPlace(input.place))],usedRequests:[],usedPanes:[input.pane]}
}
function find(state:Layout,id:string):Pane {
  const p=state.panes.find(p=>p.id===id);if(!p)throw Error('Unknown pane');return p
}
function invalidate(p:Pane,clear=true) {
  p.generation++;p.pending=null;p.freshness='unknown';if(clear)p.answer=null
}
function commitPlace(p:Pane,next:Place,history=true) {
  const checked=createPlace(next)
  if(equal(p.place,checked))return
  if(history)p.back.push(clone(p.place))
  p.place=checked;invalidate(p)
}
function copyCoordinate(target:Question,source:Question,coordinate:Coordinate):Question {
  const q=coordinate==='subject'
    ? {...target,subject:source.subject,trial:source.trial,branch:source.branch,role:source.role}
    : {...target,position:source.position,effective:source.effective,known:source.known}
  question(q);return q
}
function moveCoordinate(state:Layout,p:Pane,q:Question,coordinate:Coordinate) {
  commitPlace(p,{...p.place,question:q})
  if(p[`${coordinate}Mode`]!=='linked')return
  for(const peer of state.panes){
    if(peer.id===p.id || peer.group!==p.group || peer[`${coordinate}Mode`]!=='linked')continue
    commitPlace(peer,{...peer.place,question:copyCoordinate(peer.place.question,q,coordinate)})
  }
}
/** All successful transitions return an empty command log. Refusal throws without mutation. */
export function updateVisits(state:Layout,action:VisitAction):{state:Layout;commands:[]} {
  json(action);record(action);text(action.pane)
  const next=clone(state),p=find(next,action.pane)
  switch(action.type){
    case 'split': {
      text(action.id);if(next.usedPanes.includes(action.id))throw Error('Pane identity already used')
      // A split is a new visit at the source location, with its own Back trail.
      const child=newPane(action.id,p.place,p.group)
      next.panes.push(child);next.usedPanes.push(action.id);next.active=action.id;break
    }
    case 'activate':next.active=p.id;break
    case 'close':
      if(next.panes.length>1){next.panes=next.panes.filter(x=>x.id!==p.id);if(next.active===p.id)next.active=next.panes[0].id}
      break
    case 'detach':p.detached=true;p.subjectMode='local';p.timeMode='local';invalidate(p);break
    case 'mode': {
      oneOf(action.coordinate,['subject','time']);oneOf(action.mode,['linked','pinned','local'])
      if(action.from!==undefined){
        const source=find(next,action.from)
        if(source.id===p.id)throw Error('Follow requires another pane')
        if(action.mode!=='linked')throw Error('Follow requires linked mode')
        commitPlace(p,{...p.place,question:copyCoordinate(p.place.question,source.place.question,action.coordinate)})
        p.group=source.group
      }
      p[`${action.coordinate}Mode`]=action.mode;invalidate(p);break
    }
    case 'camera':oneOf(action.camera,cameras);commitPlace(p,{...p.place,camera:action.camera},false);break
    case 'perspective':oneOf(action.perspective,perspectives);commitPlace(p,{...p.place,perspective:action.perspective});break
    case 'viewport':viewport(action.viewport);commitPlace(p,{...p.place,viewport:action.viewport},false);break
    case 'presentation':
      record(action.patch)
      if(Object.keys(action.patch).some(k=>!['panels','scroll','kept','layer'].includes(k)))throw Error('Unsupported presentation field')
      commitPlace(p,{...p.place,...action.patch},false);break
    case 'focus':text(action.focus);commitPlace(p,{...p.place,focus:action.focus},false);break
    case 'select':
      text(action.selection);text(action.focus)
      commitPlace(p,{...p.place,selection:action.selection,focus:action.focus,path:[]});break
    case 'follow':
      edge(action.edge);text(action.focus)
      if(action.edge.from!==p.place.selection)throw Error('Relationship does not start at selection')
      if(action.perspective!==undefined)oneOf(action.perspective,perspectives)
      commitPlace(p,{...p.place,selection:action.edge.to,path:[...p.place.path,action.edge],focus:action.focus,
        perspective:action.perspective??p.place.perspective});break
    case 'seek': {
      record(action.time)
      const q={...p.place.question,position:action.time.position,effective:action.time.effective,known:action.time.known}
      question(q);moveCoordinate(next,p,q,'time');break
    }
    case 'subject': {
      record(action.subject)
      const q={...p.place.question,subject:action.subject.subject,trial:action.subject.trial,branch:action.subject.branch,role:action.subject.role}
      question(q);moveCoordinate(next,p,q,'subject');break
    }
    case 'back': {
      const saved=p.back.pop()
      if(saved){p.place=createPlace(saved);invalidate(p)}
      break
    }
    default:throw Error('Unsupported visit action')
  }
  return {state:next,commands:[]}
}
/** Host maps a named accessible control to the same semantic action for either modality. */
export function intentFromControl(modality:'keyboard'|'pointer',action:VisitAction):VisitAction {
  oneOf(modality,['keyboard','pointer']);return clone(action)
}

function validRequest(x:unknown):asserts x is Request {
  record(x);text(x.id);text(x.caller);text(x.grant)
  if(Object.keys(x).length!==3)throw Error('Invalid request fields')
}
function validGrant(x:unknown,q:Question,r:Request):asserts x is Grant {
  record(x)
  if(x.active!==true || x.id!==r.grant || x.caller!==r.caller ||
    x.subject!==q.subject || x.trial!==q.trial || x.branch!==q.branch || x.role!==q.role)throw Error('No current matching grant')
  if(Object.keys(x).length!==7)throw Error('Invalid grant fields')
}
function identity(q:Question):string {return JSON.stringify([q.subject,q.trial,q.branch,q.role])}
function matches(state:Layout,p:Pane,token:Pending):boolean {
  return !!p.pending && token.session===state.session && token.pane===p.id &&
    token.generation===p.generation && equal(token,p.pending) && equal(token.question,p.place.question)
}
/** Register a read already chosen by the host; does not send it or issue authority. */
export function beginRead(state:Layout,pane:string,request:Request,grant:Grant):Layout {
  const current=find(state,pane);validRequest(request);validGrant(grant,current.place.question,request)
  const key=JSON.stringify([request.caller,request.id])
  if(state.usedRequests.includes(key))throw Error('Read request identity already used')
  const next=clone(state),p=find(next,pane)
  p.generation++;p.freshness='unknown'
  p.pending={session:next.session,pane,generation:p.generation,request:clone(request),grant:clone(grant),question:clone(p.place.question)}
  next.usedRequests.push(key);return next
}
function validateAnswer(input:unknown,q:Question,p:Pane):asserts input is Answer {
  json(input);record(input);question(input.question)
  if(!equal(input.question,q))throw Error('Crossed question')
  if(q.position===null && input.confirmed===null){
    if(q.trial!==null || q.branch!==null || q.effective!==null || q.known!==null || input.facts!==undefined)throw Error('Invalid static answer')
    return
  }
  record(input.confirmed)
  if(typeof input.confirmed.complete!=='boolean')throw Error('Missing confirmation completeness')
  const through=input.confirmed.through
  if(q.position===null){if(through!==null)throw Error('Static confirmation has time')}
  else {
    finite(through)
    if(q.position!=='latest' && through!==q.position)throw Error('Wrong confirmed position')
    if(q.known!>through)throw Error('Knowledge beyond confirmation')
    const previous=p.highWater.find(x=>x.identity===identity(q))
    if(q.position==='latest' && previous && through<previous.through)throw Error('Latest confirmation regressed')
  }
  if(input.facts!==undefined){
    if(!Array.isArray(input.facts))throw Error('Malformed facts')
    for(const fact of input.facts){
      record(fact)
      if(through===null)throw Error('Static answer cannot carry run facts')
      if(fact.at!==undefined){finite(fact.at);if(fact.at>(through as number))throw Error('Fact beyond prefix')}
      if(fact.known!==undefined){finite(fact.known);if(q.known===null || fact.known>q.known)throw Error('Fact not yet known')}
      if(fact.subject!==undefined && fact.subject!==q.subject)throw Error('Crossed fact subject')
      if(fact.branch!==undefined && fact.branch!==q.branch)throw Error('Crossed fact branch')
    }
  }
}
/** Atomic read acceptance. Rejection returns the original state, even its labels/focus. */
export function acceptReply(state:Layout,pane:string,token:Pending,reply:unknown,currentGrant:Grant):{state:Layout;commands:[];accepted:boolean} {
  try {
    const p=find(state,pane)
    if(!matches(state,p,token))throw Error('Expired visit')
    validGrant(currentGrant,p.place.question,token.request)
    if(!equal(currentGrant,token.grant))throw Error('Grant changed')
    record(reply);validRequest(reply.request)
    if(!equal(reply.request,token.request))throw Error('Crossed request')
    validateAnswer(reply.answer,p.place.question,p)
    const next=clone(state),target=find(next,pane)
    target.answer=clone(reply.answer);target.pending=null;target.freshness='confirmed'
    const through=reply.answer.confirmed?.through??null
    if(through!==null){
      const key=identity(p.place.question),previous=target.highWater.find(x=>x.identity===key)
      if(previous)previous.through=Math.max(previous.through,through)
      else target.highWater.push({identity:key,through})
    }
    return {state:next,commands:[],accepted:true}
  }catch{return {state,commands:[],accepted:false}}
}
/** Transport failure establishes unknown freshness, not absence of owner events. */
export function failRead(state:Layout,pane:string,token:Pending):Layout {
  const p=find(state,pane)
  if(!matches(state,p,token))return state
  const next=clone(state);invalidate(find(next,pane),false);return next
}
/** Explicit host revocation/disconnection; no retained answer or request survives. */
export function revokeReads(state:Layout):Layout {
  const next=clone(state);next.panes.forEach(p=>invalidate(p));return next
}

export type SavedLayout = {
  format:'multiverse.visit-layout/1';previousSession:string;origin:Origin;active:string;
  panes:{id:string;group:string;detached:boolean;subjectMode:LinkMode;timeMode:LinkMode;place:Place;back:Place[]}[]
}
export function saveLayout(state:Layout):SavedLayout {
  return {format:'multiverse.visit-layout/1',previousSession:state.session,origin:clone(state.origin),active:state.active,
    panes:state.panes.map(p=>({id:p.id,group:p.group,detached:p.detached,subjectMode:p.subjectMode,timeMode:p.timeMode,
      place:createPlace(p.place),back:p.back.map(createPlace)}))}
}
/** Restores references only. Host supplies a fresh session ID and verified origin. */
export function restoreLayout(saved:unknown,context:{session:string;origin:Origin}):Layout {
  json(saved);record(saved);text(context.session);origin(context.origin);origin(saved.origin)
  if(saved.format!=='multiverse.visit-layout/1' || !equal(saved.origin,context.origin))throw Error('Layout binding mismatch')
  text(saved.previousSession)
  if(saved.previousSession===context.session)throw Error('Restore needs a fresh session identity')
  if(!Array.isArray(saved.panes) || !saved.panes.length)throw Error('Empty layout')
  const panes=saved.panes.map(raw=>{
    record(raw);text(raw.id);text(raw.group)
    oneOf(raw.subjectMode,['linked','pinned','local']);oneOf(raw.timeMode,['linked','pinned','local'])
    if(typeof raw.detached!=='boolean' || !Array.isArray(raw.back))throw Error('Malformed pane')
    return {...newPane(raw.id,createPlace(raw.place),raw.group),detached:raw.detached,
      subjectMode:raw.subjectMode,timeMode:raw.timeMode,back:raw.back.map(createPlace)}
  })
  const ids=panes.map(p=>p.id)
  if(new Set(ids).size!==ids.length || !ids.includes(saved.active as string))throw Error('Invalid pane identity')
  return {format:'multiverse.visits/1',session:context.session,origin:clone(context.origin),active:saved.active as string,
    paused:true,panes,usedRequests:[],usedPanes:ids}
}
/** Ordered UI-independent reading model. Host renders names, visible focus and controls. */
export function describeVisits(state:Layout) {
  return state.panes.map(p=>({id:p.id,active:state.active===p.id,detached:p.detached,
    subject:p.place.question.subject,question:clone(p.place.question),selection:p.place.selection,
    focus:p.place.focus,path:clone(p.place.path),camera:p.place.camera,perspective:p.place.perspective,
    subjectMode:p.subjectMode,timeMode:p.timeMode,freshness:p.freshness,
    confirmed:p.answer ? clone(p.answer.confirmed) : null,
    announcement:`${p.place.selection}; ${p.place.path.map(e=>e.id).join(' / ') || 'direct'}; subject ${p.subjectMode}; time ${p.timeMode}; ${p.freshness}`,
    controls:[
      {name:'Back',enabled:p.back.length>0,action:{type:'back',pane:p.id} as VisitAction},
      {name:'Focus this pane',enabled:true,action:{type:'activate',pane:p.id} as VisitAction},
      {name:'Detach visit',enabled:!p.detached,action:{type:'detach',pane:p.id} as VisitAction},
      {name:'Close visit',enabled:state.panes.length>1,action:{type:'close',pane:p.id} as VisitAction},
      ...(['subject','time'] as const).flatMap(coordinate=>(['linked','pinned','local'] as const).map(mode=>({
        name:`${mode==='linked'?'Link':mode==='pinned'?'Pin':'Explore locally'} ${coordinate}`,enabled:true,
        action:{type:'mode',pane:p.id,coordinate,mode} as VisitAction})))
    ]}))
}
