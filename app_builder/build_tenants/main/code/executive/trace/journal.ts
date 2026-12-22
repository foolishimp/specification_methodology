// T-023. Keep only a readable projection of a visit. No replay, storage or transport.
import type {Pin,Ref} from '../../projects/model.ts'
import type {Review} from '../review.ts'
import type {Action,Trace} from './trace.ts'

type Section='Overview'|'Flow and sources'|'Changes'|'Builder proposal'
type MapAction='back'|'overview'|'select'|'follow'|'open'|'list'|'map'
export type ReviewAction=Section|'step'|'open map'|'close map'|'open play'|'close play'|'open scenario'|'close scenario'
  |{type:'map',action:MapAction,target:Pin|Ref|null,refused:boolean}
  |{type:'source',target:Ref,open:boolean}
export type JournalContext={surface:'embedded'|'standalone',build?:string|null,width?:number,height?:number}
const controls={
  open:'Open Trace',close:'Close Trace',unavailable:'Open Trace',stop:'Stop movement',
  direct:'Direct',cinematic:'Cinematic',queue:'Queue',compare:'Compare',replay:'Replay',
  steps:'Steps',sources:'Sources',trail:'Path',context:'Preview record',
  'show canvas':'Show canvas','hide canvas':'Hide canvas',
  'show evidence':'Show evidence','hide evidence':'Hide evidence',save:'Save place',restore:'Restore place'
}
export type TraceAction=Action|keyof typeof controls
const operations={
  visit:'Visit',append:'Add to queue',step:'Jump to step',overview:'Overview',next:'Next in queue',
  back:'Back',cancel:'Cancel queue',keep:'Keep',view:'Adjust view',seek:'Seek',fork:'Start branch',
  discard:'Discard branch',resume:'Resume'
} satisfies Record<Action['type'],string>

type Entry=Readonly<{
  n:number,seconds:number,camera:number,summary:string,line:string,bytes:number
}>
export type Journal=Readonly<{
  review:string,app:string,revision:string,section:Section,location:string,
  start:number,entries:readonly Entry[]
}>
const maxEntries=48,maxBytes=8192
const encoder=new TextEncoder()
const bytes=(s:string)=>encoder.encode(s).length
const time=(n:number)=>Number.isFinite(n)&&n>=0&&n<=Number.MAX_SAFE_INTEGER?n:0
const pad=(n:number)=>String(n).padStart(2,'0')

// Imported identifiers and labels are data. Use a position in this exact review
// when a name cannot safely fit on one line. Never echo a supplied key or error.
const sensitive=/(?:secret|password|passwd|token|api[_ -]?key|bearer|credential|private[_ -]?key|\b(?:sk-|ghp_|xox[baprs]-)|\.\w{2,6}\b)/i
function id(value:string,fallback:string){
  return /^[a-z0-9_-]{1,48}$/i.test(value)&&!sensitive.test(value)?value:fallback
}
function title(value:string){
  if(value.length>512||!/^[\p{L}\p{M}\p{N} ,’“”'·?!&().–—-]+$/u.test(value)||sensitive.test(value))return ''
  const chars=Array.from(value.trim())
  return ' · '+chars.slice(0,56).join('')+(chars.length>56?'…':'')
}
function stepName(r:Review,index:number){
  const step=r.brief.steps[index]
  return step?'step '+(index+1)+' '+id(step.id,'(ID omitted)')+title(step.title):'whole proposal'
}
function recordName(r:Review,p:Pin|Ref|null){
  if(!p)return 'overview'
  const index=r.models.findIndex(m=>m.id===p.model&&m.revision===p.revision)
  const model=r.models[index]
  if(!model)return 'unavailable record'
  const name=index===0?'proposal/'+id(r.brief.id,'app'):id(model.id,'model #'+(index+1))
  const pin=name+'@'+id(model.revision,'model #'+(index+1))
  if(!('item' in p))return pin
  const at=model.items.findIndex(item=>item.id===p.item)
  const item=model.items[at]
  return item?pin+'/'+id(item.id,'item #'+(at+1))+title(item.title):'unavailable record'
}

function add(j:Journal,now:number,location:string,summary:string,detail=location,camera=false){
  const last=j.entries.at(-1)
  const merge=camera&&!!last?.camera
  const previous=merge?j.entries.slice(0,-1):j.entries
  const n=merge?last.n:(last?.n??0)+1
  const count=camera?(merge?last.camera+1:1):0
  const seconds=Math.max(last?.seconds??0,Math.floor((time(now)-j.start)/1000))
  const stamp='+'+pad(Math.floor(seconds/60))+':'+pad(seconds%60)
  if(count>1)summary+=' ×'+count
  const line='#'+n+' '+stamp+' '+summary+(detail?' → '+detail:'')
  const entries=[...previous,{n,seconds,camera:count,summary,line,bytes:bytes(line)+1}]
  // Reserve room for context, the current state and the repeated last action.
  let size=512+bytes(location)+bytes(summary)+entries.reduce((sum,e)=>sum+e.bytes,0)
  while(entries.length>maxEntries||size>maxBytes&&entries.length>1)size-=entries.shift()!.bytes
  return {...j,location,entries}
}

function reviewLocation(section:Section,r:Review,step:number){
  return 'Review · '+section+' · '+stepName(r,step)
}
export function startJournal(r:Review,step:number,now:number,section:Section=step<0?'Overview':'Flow and sources'):Journal{
  const location=reviewLocation(section,r,step)
  return add({review:r.id,app:id(r.brief.id,'application'),revision:id(r.brief.revision,'omitted'),
    section,location,start:time(now),entries:[]},now,location,'Open review')
}
export function clearJournal(j:Journal,now:number):Journal{
  return {...j,start:time(now),entries:[]}
}

export function logReview(j:Journal,r:Review,step:number,a:ReviewAction,now:number):Journal{
  if(j.review!==r.id)return j
  const here=reviewLocation(j.section,r,step)
  if(typeof a==='object'){
    if(a.type==='source')return add(j,now,here,(a.open?'Show':'Hide')+' source · '+recordName(r,a.target))
    const names={back:'Back',select:'select',overview:'overview',follow:'follow',open:'open',list:'List',map:'Map'}
    if(a.type!=='map'||!Object.hasOwn(names,a.action))return j
    const target=recordName(r,a.target)
    const label='Map '+names[a.action]
    return a.refused?add(j,now,j.location,label+' · refused · '+target,''):
      add(j,now,'Map · '+target+' · from '+stepName(r,step),label+' · done',target)
  }
  switch(a){
    case 'step':case 'Overview':case 'Flow and sources':case 'Changes':case 'Builder proposal':{
      const section=a==='step'?'Flow and sources':a
      return add({...j,section},now,reviewLocation(section,r,step),a==='step'?'Select step':'Open section')
    }
    case 'open map':case 'open play':case 'open scenario':{
      const name=a==='open map'?'Map':a==='open play'?'Play':'Scenario'
      return add(j,now,name+' · from '+stepName(r,step),'Open '+name)
    }
    case 'close map':case 'close play':case 'close scenario':
      return add(j,now,here,a==='close map'?'Close Map':a==='close play'?'Close Play':'Close Scenario')
    default:return j
  }
}

// Only exact, known failures select a reason. Never retain the error itself.
function reason(error:string|null,action:TraceAction){
  switch(error){
    case 'Open this place from the same review and original step.':return 'wrong review or starting step'
    case 'Use a trace place no larger than 256 KiB.':return 'place too large'
    case 'That inspection is already queued.':return 'already queued'
    case 'Finish or cancel the queue before changing its origin.':return 'different queue origin'
    case 'The queue is empty.':return 'empty queue'
    case 'Queue at most eight inspections.':return 'queue full'
    case 'Resume the trace or start a branch before changing this visit.':return 'rewound'
    case 'Trace limit reached. Copy your place or rewind and branch. Cancel any pending queue.':return 'history full'
    case 'No previous visit.':return 'at start'
    case 'Discard the current branch before starting another.':return 'already on a branch'
    case 'There is no branch to discard.':return 'no branch'
    case 'Choose an existing trace position.':return 'unknown position'
    default:return action==='restore'?'invalid place':'unavailable here'
  }
}

function cameraPosition(t:Trace){
  const {x,y,zoom}=t.project.view
  return 'x '+Math.round(x)+' y '+Math.round(y)+' · '+Math.round(zoom*100)+'%'
}

export function logTrace(j:Journal,t:Trace,a:TraceAction,now:number,refused=t.error!==null,target?:Ref):Journal{
  const r=t.review
  if(j.review!==r.id||t.id!==r.id)return j
  const index=r.brief.steps.findIndex(s=>s.id===t.step)
  if(a==='close')return add(j,now,reviewLocation(j.section,r,index),'Close Trace')
  const origin=stepName(r,index)
  const record=recordName(r,t.project.view.selection)
  const track=(t.branch?'branch':'original')+' '+t.cursor+'/'+t.events.length
  const queue='queued '+t.queue.length,kept='kept '+t.project.kept.length
  const {x,y,zoom}=t.project.view
  const position=x||y||zoom!==1?' · '+cameraPosition(t):''
  const here=['Trace · from '+origin,record,track,queue,kept].join(' · ')+position
  let label:string,detail='',via='',camera=false
  if(typeof a==='string'){
    if(!Object.hasOwn(controls,a))return j
    label=controls[a]
    if(a==='unavailable')refused=true
    if(a==='open'){
      detail=target&&!refused?origin+' → '+record:origin
      if(!refused)target=undefined
    }
    if(a==='restore'||a==='replay')detail=record+' · '+track
    if(a==='queue')detail=queue
    if(a==='compare')detail=kept
  }else{
    if(!Object.hasOwn(operations,a.type))return j
    label=operations[a.type]
    camera=a.type==='view'&&!refused
    if('via' in a&&(a.via==='keyboard'||a.via==='pointer'))via=' · '+a.via
    switch(a.type){
      case 'visit':case 'step':case 'overview':case 'back':detail=record;break
      case 'next':detail=record+' · '+queue;break
      case 'seek':case 'fork':case 'resume':case 'discard':detail=record+' · '+track;break
      case 'append':
        if(!refused)target=t.queue.at(-1)?.ref
        detail=queue
        break
      case 'cancel':detail=queue;break
      case 'view':detail=cameraPosition(t);break
      case 'keep':
        detail=kept
        target=a.ref
        if(!refused&&!t.project.kept.some(p=>p.model===a.ref.model&&p.revision===a.ref.revision&&p.item===a.ref.item))
          label='Remove kept record'
        break
    }
  }
  const result=refused?'refused · '+reason(t.error,a):a==='stop'?'stopped':'done'
  const attempt=target?' · '+recordName(r,target):''
  return add(j,now,here,label+' · '+result+attempt+via,refused?'still at '+record:detail,camera)
}

export function formatJournal(j:Journal,context?:JournalContext):string{
  const report=['Navigation log · '+j.app+' · Rev '+j.revision,'Review '+j.review]
  if(context){
    const {surface,build,width:w,height:h}=context
    const details=[surface==='embedded'?'Embedded':'Standalone']
    if(build&&/^[a-f0-9]{12}$/.test(build))details.push('build '+build)
    if(w&&h&&Number.isInteger(w)&&Number.isInteger(h)&&w>0&&h>0&&w<=100000&&h<=100000)details.push(w+'×'+h)
    report.push(details.join(' · '))
  }
  report.push('Now · '+j.location)
  const last=j.entries.at(-1)
  if(!last)return [...report,'Log cleared. No navigation since clear.'].join('\n')
  report.push('Last · #'+last.n+' '+last.summary,'')
  const omitted=j.entries[0].n-1
  if(omitted)report.push('… '+omitted+' earlier '+(omitted===1?'entry':'entries')+' omitted')
  return [...report,...j.entries.map(e=>e.line)].join('\n')
}
