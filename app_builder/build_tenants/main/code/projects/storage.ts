import {workspaceStore} from '../workspace-store.ts'
import {z} from 'zod'
import {Model, content, findModel, key, pin, stamp} from './model.ts'
import {Local,Portable,modelProjectFormat,localRecord,overview,type NamedView,type Sharing} from './views.ts'
import {Project, cleanProfileAdvice} from './state.ts'

export type Store=Pick<Storage,'length'|'key'|'getItem'|'setItem'>
export type Shelf={projects:Project[],catalog:Model[],issues:string[],shared?:{id:string,views:NamedView[]}[]}
export type Receipt={status:'completed'|'not_effected'|'completion_unknown',message:string}
const projectPrefix='multiverse.v1.project.'
const modelPrefix='multiverse.v1.model.'
const projectKey=(p:Project)=>projectPrefix+p.id
const modelKey=(m:Model)=>modelPrefix+key(pin(m))
const inaccessible='Local storage is unavailable. Check browser permissions and refresh.'
const conflict='The saved record changed. Export your open copy before reopening the saved one.'
const complete=(message:string):Receipt=>({status:'completed',message})
const refuse=(message:string):Receipt=>({status:'not_effected',message})
const uncertain=(message:string):Receipt=>({status:'completion_unknown',message})
function browserStore():Store|undefined {
  try{return workspaceStore()}catch{return undefined}
}

function invalid(error:z.ZodError){
  const issue=error.issues[0]
  return issue.path.includes('format')?'Unsupported format version. Keep the original file.':
    'Invalid record. '+[issue.path.join('.'),issue.message].filter(Boolean).join(' · ')
}

// Only the project namespace is read here. A damaged record remains in place
// and never prevents inspection of other valid records.
export function load(examples:readonly Model[],store=browserStore()):Shelf{
  return inspect(examples,store).shelf
}
function inspect(examples:readonly Model[],store:Store|undefined){
  const projects:Project[]=[],issues:string[]=[]
  const shared:NonNullable<Shelf['shared']>=[]
  const available=new Map<string,Model>(),conflicts=new Set<string>()
  let readable=!!store
  function include(model:Model){
    const id=modelKey(model)
    if(conflicts.has(id))return
    if(available.has(id)){
      conflicts.add(id)
      available.delete(id)
      issues.push(id+' · Duplicate source identity. Check both revisions.')
    }else available.set(id,model)
  }
  for(const example of examples){
    const parsed=Model.safeParse(example)
    if(parsed.success)include(parsed.data)
    else issues.push(invalid(parsed.error))
  }
  if(!store)issues.push(inaccessible)
  else try{
    for(let i=0;i<store.length;i++){
      const id=store.key(i)
      if(!id||(!id.startsWith(projectPrefix)&&!id.startsWith(modelPrefix)))continue
      let raw:string|null
      try{raw=store.getItem(id)}catch{
        readable=false
        issues.push(id+' · '+inaccessible)
        continue
      }
      try{
        const result=(id.startsWith(projectPrefix)?Local:Model).safeParse(JSON.parse(raw??''))
        if(!result.success){issues.push(id+' · '+invalid(result.error));continue}
        const record=result.data
        if(id!==('project' in record?projectKey(record.project):modelKey(record))){
          issues.push(id+' · The identity differs from the storage key.')
        }else if('project' in record){
          projects.push(record.project)
          if(record.views.length)shared.push({id:record.project.id,views:record.views})
        }else include(record)
      }catch{issues.push(id+' · Cannot read this record. Check the original data.')}
    }
  }catch{readable=false;issues.push(inaccessible)}
  const shelf={projects,catalog:[...available.values()],issues,...(shared.length?{shared}:{})}
  return {shelf,readable,conflicts}
}

type Write={id:string,previous:string|null,value:string}

// The host supplies the intended subject and the previous confirmed state.
// Observe the exact key even after an exception or lost acknowledgement.
function write(store:Store,{id,previous,value}:Write):Receipt{
  try{if(store.getItem(id)!==previous)return refuse(conflict)}
  catch{return refuse(inaccessible)}
  try{store.setItem(id,value)}catch{/* Readback below determines the result. */}
  try{
    const observed=store.getItem(id)
    if(observed===value)return complete('Saved in this browser.')
    if(observed===previous)return refuse('Save failed. Check storage permissions and free space.')
  }catch{/* A failed read cannot establish absence. */}
  return uncertain('Could not verify '+id+'. Refresh and check the stored record before retrying.')
}

export function save(project:Project,previous:Project|null,store=browserStore(),sharing?:Sharing):Receipt{
  if(!store)return refuse(inaccessible)
  const proposed=Local.safeParse(localRecord(project,sharing?.views??[]))
  if(!proposed.success)return refuse(invalid(proposed.error))
  const id=projectKey(proposed.data.project)
  let before:string|null
  try{before=store.getItem(id)}catch{return refuse(inaccessible)}
  if(previous===null&&before!==null)return refuse('A record already exists for this project ID. Open the saved project.')
  if(previous!==null){
    if(before===null)return refuse(conflict)
    const prior=Local.safeParse(localRecord(previous,sharing?.previous??[]))
    let observed
    try{observed=Local.safeParse(JSON.parse(before))}catch{return refuse(conflict)}
    if(!prior.success||!observed.success||prior.data.project.id!==proposed.data.project.id||
      JSON.stringify(observed.data)!==JSON.stringify(prior.data))return refuse(conflict)
  }
  return write(store,{id,previous:before,value:JSON.stringify(localRecord(proposed.data.project,proposed.data.views))})
}

const Models=z.array(Model).min(1).refine(
  models=>new Set(models.map(modelKey)).size===models.length,'Duplicate model and revision'
)

export function exportJSON(data:Project|Portable|Model|Model[]):string{
  const valid=Array.isArray(data)?Models.parse(data):
    data.format===modelProjectFormat?Portable.parse(data):
    data.format==='multiverse.project/1'?Project.parse(data):Model.parse(data)
  return JSON.stringify(valid,null,2)
}

export function importJSON(text:string,examples:readonly Model[],store=browserStore()):Receipt{
  if(!store)return refuse(inaccessible)
  let data:unknown
  try{data=JSON.parse(text)}catch{return refuse('Invalid JSON. Choose a project or model file.')}
  if(data&&typeof data==='object'&&'format' in data&&data.format===modelProjectFormat){
    const file=Portable.safeParse(data)
    if(!file.success)return refuse(invalid(file.error))
    return save(overview(file.data),null,store,{views:file.data.views,previous:[]})
  }
  if(data&&typeof data==='object'&&'format' in data&&data.format==='multiverse.project/1'){
    const parsed=Project.safeParse(data)
    if(!parsed.success)return refuse(invalid(parsed.error))
    return save(parsed.data,null,store)
  }
  const parsed=Models.safeParse(Array.isArray(data)?data:[data])
  if(!parsed.success)return refuse(invalid(parsed.error))
  const {shelf,readable,conflicts}=inspect(examples,store)
  if(!readable)return refuse(inaccessible)
  const members=shelf.projects.flatMap(p=>p.members)
  const writes:Write[]=[]
  // Check the whole set before writing any member. Import never updates an
  // existing model, even when the display name and all item IDs agree.
  for(const model of parsed.data){
    const id=modelKey(model)
    const current=findModel(shelf.catalog,pin(model))
    if(current&&content(current)===content(model))continue
    const saved=members.filter(m=>m.model===model.id&&m.revision===model.revision)
    const name=model.id+' · Rev '+model.revision
    const advice=saved.length?cleanProfileAdvice:'Import this file in a clean browser profile to keep the copies separate.'
    if(current||conflicts.has(id)){
      if(examples.some(example=>modelKey(example)===id))
        return refuse(name+' conflicts with a built-in model. Ask the model owner for a build with the matching revision.')
      return refuse(name+' conflicts with the copy in this library. '+advice)
    }
    try{if(store.getItem(id)!==null)return refuse(name+' already has a record here that could not be verified. '+advice)}
    catch{return refuse(inaccessible)}
    const signature=stamp(model)
    if(saved.length&&!saved.some(m=>m.stamp===signature))
      return refuse(name+' differs from the saved project. Choose the original model file or contact the model owner.')
    writes.push({id,previous:null,value:JSON.stringify(model)})
  }
  for(const [i,command] of writes.entries()){
    const receipt=write(store,command)
    if(receipt.status!=='completed')return i===0?receipt:
      uncertain('Verified '+i+' of '+writes.length+' new revisions. Refresh to inspect the library. '+receipt.message)
  }
  return complete(writes.length?'Model revisions imported.':'These revisions are already available.')
}
