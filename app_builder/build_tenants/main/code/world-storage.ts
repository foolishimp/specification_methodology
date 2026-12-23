import {workspaceStore,lifetime} from './workspace-store.ts'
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
export type RecordIssue={id:string,name?:string,reason:string}
export type Library={revisions:Revision[],apps:Draft[],issues:RecordIssue[],error?:string}
const inaccessible='Read only. This browser cannot verify local records. Keep this tab open and check site storage.'
const unavailable=():Library=>({revisions:[],apps:[],issues:[],error:inaccessible})

function choices(source:Revision,outputs:string[]){
  return outputs.length>0&&new Set(outputs).size===outputs.length&&
    outputs.every(key=>source.world.outputs.includes(key)&&source.world.nodes.some(n=>n.id===key))
}
function byDate(a:{saved:number},b:{saved:number}){return b.saved-a.saved}
function nextNumber(library:Library,world:World){
  return 1+Math.max(0,...library.revisions.filter(r=>r.world.id===world.id).map(r=>r.number))
}
// Schema conversion is an in-memory view of known legacy records. No read writes back.
export function inspect(store:LocalStore):Library{
  const revisions:Revision[]=[],apps:Draft[]=[],issues:RecordIssue[]=[]
  const candidates:Revision[]=[],drafts:Draft[]=[]
  const index=new Map<string,Revision>()
  let keys:(string|null)[]
  try{keys=Array.from({length:store.length},(_,i)=>store.key(i))}catch{return unavailable()}
  for(const key of keys){
    if(!key?.startsWith(worldKey))continue
    const id=key.slice(worldKey.length)
    let name:string|undefined
    try{
      const value=JSON.parse(store.getItem(key)??'')
      const label=value?.name??value?.world?.name
      name=typeof label==='string'?label.slice(0,120):undefined
      const record=Entry.parse(value)
      if(record.id!==id){issues.push({id,name,reason:'Stored identity does not match this key.'});continue}
      if(record.kind==='app')drafts.push(record)
      else candidates.push(record)
    }catch{issues.push({id,name,reason:'Unreadable record or unavailable model revision.'})}
  }
  // A child never establishes its own predecessor. Ambiguous numbers cannot win by storage order.
  const versions=new Map<string,Set<number>>()
  const duplicates=new Set<string>()
  for(const r of candidates){
    const numbers=versions.get(r.world.id)??new Set<number>()
    if(numbers.has(r.number))duplicates.add(r.world.id+'#'+r.number)
    numbers.add(r.number)
    versions.set(r.world.id,numbers)
  }
  for(const r of candidates.sort((a,b)=>a.number-b.number)){
    const base=r.parent&&index.get(r.parent)
    const valid=r.number===1?r.parent===null:base&&base.world.id===r.world.id&&base.number<r.number
    if(!valid||duplicates.has(r.world.id+'#'+r.number)){
      issues.push({id:r.id,name:r.world.name,reason:'Missing predecessor or ambiguous revision number.'})
    }else{
      index.set(r.id,r)
      revisions.push(r)
    }
  }
  for(const draft of drafts){
    const {id,name,source,outputs}=draft
    if(!same(source,index.get(source.id))||!choices(source,outputs)){
      issues.push({id,name,reason:'Pinned source or result selection cannot be verified.'})
      continue
    }
    try{if(verifiedTrace(draft)){apps.push(draft);continue}}catch{/* Keep other verified records available. */}
    issues.push({id,name,reason:'Replay differs from the saved trace. This draft is unavailable.'})
  }
  const error=issues.length?'Read only. Check unavailable records before saving. Verified work is still available.':undefined
  return {revisions:revisions.sort(byDate),apps:apps.sort(byDate),issues,error}
}

// Compare models independently of the saved canvas coordinates.
export function sameDefinition(a:World,b:World){
  const model=(w:World)=>({...w,nodes:w.nodes.map(({x,y,...node})=>node)})
  return same(model(a),model(b))
}
export function layoutOnly(a:World,b:World){return !same(a,b)&&sameDefinition(a,b)}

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
  const parsed=Entry.safeParse(entry)
  if(!parsed.success||!same(parsed.data,entry))return refusal('The proposed record is invalid.')
  const key=worldKey+entry.id,raw=JSON.stringify(entry)
  const current=inspect(store)
  if(current.error)return refusal(current.error)
  try{
    const valid=entry.kind==='revision'?
      entry.parent===(source?.id??null)&&(source?source.world.id===entry.world.id:entry.number===1)&&
        nextNumber(current,entry.world)===entry.number:
      same(source,entry.source)&&choices(entry.source,entry.outputs)&&same(entry.trace,replay(entry))
    if(!valid||store.getItem(key)!==null||(source&&!same(source,current.revisions.find(r=>r.id===source.id))))
      return refusal('Local records changed. Open the revision list to refresh, then try again.')
  }catch{return refusal(inaccessible)}
  try{store.setItem(key,raw)}catch{/* Observe before deciding whether this write landed. */}
  try{
    const result=store.getItem(key)
    if(result===raw)return {status:'completed',message:'Saved in '+lifetime+'.'}
    if(result===null)return refusal('Save failed. Check browser storage permissions and free space. Your edits are still here.')
  }catch{/* An uncertain write must not be retried automatically. */}
  return {status:'completion_unknown',message:'Could not verify the save. Check local records before retrying.'}
}

export function load():Library{
  try{return inspect(workspaceStore())}catch{return unavailable()}
}
export function commit(request:Request):Receipt{
  try{return append(request,workspaceStore())}catch{return refusal(inaccessible)}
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
