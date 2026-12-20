import {z} from 'zod'
import {same} from './contracts.ts'
import {World,WorldTrace,evaluateWorld,ports} from './world.ts'

// Every append gets a fresh key. Editing a revision never rewrites that record.
export const worldKey='stdo.world.v1.'
export type LocalStore=Pick<Storage,'length'|'getItem'|'key'|'setItem'>
const id=z.string().regex(/^[a-z0-9-]{1,80}$/i)
const saved=z.number().int().nonnegative()
const Revision=z.strictObject({
  kind:z.literal('revision'),id,saved,number:z.number().int().positive(),parent:id.nullable(),world:World
})
export type Revision=z.infer<typeof Revision>
const Draft=z.strictObject({
  kind:z.literal('app'),id,saved,name:z.string().min(1).max(120),source:Revision,
  outputs:z.array(z.string()).min(1).max(64),trace:WorldTrace
})
export type Draft=z.infer<typeof Draft>
const Entry=z.discriminatedUnion('kind',[Revision,Draft])
type Request={entry:Revision|Draft,source:Revision|null}
export type Library={revisions:Revision[],apps:Draft[],error?:string}
const inaccessible='Read only. This browser cannot verify local records. Keep this tab open and check site storage.'
const unavailable=():Library=>({revisions:[],apps:[],error:inaccessible})

function choices(source:Revision,outputs:string[]){
  return outputs.length>0&&new Set(outputs).size===outputs.length&&
    outputs.every(key=>source.world.outputs.includes(key)&&source.world.nodes.some(n=>n.id===key))
}
function byDate(a:{saved:number},b:{saved:number}){return b.saved-a.saved}
function nextNumber(library:Library,world:World){
  return 1+Math.max(0,...library.revisions.filter(r=>r.world.id===world.id).map(r=>r.number))
}
export function inspect(store:LocalStore):Library{
  const revisions:Revision[]=[],apps:Draft[]=[]
  try{
    const length=store.length
    for(let i=0;i<length;i++){
      const key=store.key(i)
      if(!key?.startsWith(worldKey))continue
      const record=Entry.parse(JSON.parse(store.getItem(key)??''))
      if(worldKey+record.id!==key)return unavailable()
      if(record.kind==='app')apps.push(record)
      else revisions.push(record)
    }
    const index=new Map(revisions.map(r=>[r.id,r]))
    for(const r of revisions){
      const base=r.parent&&index.get(r.parent)
      if(r.number===1?r.parent!==null:!base||base.world.id!==r.world.id||base.number>=r.number)return unavailable()
    }
    for(const app of apps){
      if(!same(app.source,index.get(app.source.id))||!choices(app.source,app.outputs)||!verifiedTrace(app))return unavailable()
    }
    return {revisions:revisions.sort(byDate),apps:apps.sort(byDate)}
  }catch{return unavailable()}
}

export function revision(world:World,source:Revision|null,library:Library,id:string,saved:number):Request{
  const number=nextNumber(library,world)
  if(source?source.world.id!==world.id:number!==1)throw Error('Open the original world before saving.')
  const entry=Revision.parse({kind:'revision',id,saved,number,parent:source?.id??null,world})
  return {entry,source}
}
export function appDraft(source:Revision,name:string,outputs:string[],id:string,saved:number):Request{
  if(!choices(source,outputs))throw Error('Choose one or more results from the saved revision.')
  const trace=evaluateWorld(source.world,outputs)
  const entry=Draft.parse({kind:'app',id,saved,name:name.trim(),source,outputs,trace})
  return {entry,source}
}
type Receipt={status:'not_effected'|'completion_unknown'|'completed',message:string}
function refusal(message:string):Receipt{return {status:'not_effected',message}}
export function append({entry,source}:Request,store:LocalStore):Receipt{
  const key=worldKey+entry.id,raw=JSON.stringify(entry)
  const current=inspect(store)
  if(current.error)return refusal(current.error)
  try{
    if(store.getItem(key)!==null||(source&&!same(source,current.revisions.find(r=>r.id===source.id)))||
      (entry.kind==='revision'&&nextNumber(current,entry.world)!==entry.number))
      return refusal('Local records changed. Open the revision list to refresh, then try again.')
  }catch{return refusal(inaccessible)}
  try{store.setItem(key,raw)}catch{/* Observe before deciding whether this write landed. */}
  try{
    const result=store.getItem(key)
    if(result===raw)return {status:'completed',message:'Saved in this browser.'}
    if(result===null)return refusal('Save failed. Check browser storage permissions and free space. Your edits are still here.')
  }catch{/* An uncertain write must not be retried automatically. */}
  return {status:'completion_unknown',message:'Could not verify the save. Check local records before retrying.'}
}

export function load():Library{
  try{return inspect(window.localStorage)}catch{return unavailable()}
}
export function commit(request:Request):Receipt{
  try{return append(request,window.localStorage)}catch{return refusal(inaccessible)}
}

export function replay(app:Draft){
  return WorldTrace.parse(evaluateWorld(app.source.world,app.outputs))
}

// The first preview named the blocked port in place of its consumer. Accept just
// that generated wording as well, without rewriting the user's pinned record.
function verifiedTrace(app:Draft){
  const trace=replay(app)
  if(same(app.trace,trace))return true
  for(const step of trace.steps){
    if(step.status!=='blocked')continue
    for(const [i,port] of ports(step.kind).entries()){
      const input=trace.steps.find(t=>t.id===step.inputs[i])
      if(!input)continue
      const suffix=' ('+input.status+'). Check that input.'
      const message=step.name+' requires '+(input.name||input.id)+suffix
      if(!step.detail.startsWith(message))continue
      const earlier=port.label+' depends on '+input.name+suffix
      step.detail=earlier+step.detail.slice(message.length)
      const issue=trace.issues.indexOf(step.name.trim()+' · '+message)
      if(issue!==-1)trace.issues[issue]=step.name.trim()+' · '+earlier
      break
    }
  }
  return same(app.trace,trace)
}
