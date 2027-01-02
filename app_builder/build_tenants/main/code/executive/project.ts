// T-016. One portable project. Each application keeps its own review history.
import {z} from 'zod'
import {Model,content,key,pin} from '../projects/model.ts'
import {Correction,currentPacket,selectReview,verifyHistory,type History} from './history.ts'

const text=z.string().regex(/\S/).refine(value=>!value.includes('\0'))
const nameSchema=text.max(80)
const File=z.strictObject({
  format:z.literal('multiverse.project/2'),id:text,name:nameSchema,
  applications:z.array(z.unknown()),models:Model.array(),active:text.nullable()
})
export type Workspace=Omit<z.infer<typeof File>,'applications'>&{applications:History[]}
export type Source={model:Model,explicit:boolean,consumers:{app:string,id:string,revision:string}[]}

export function createWorkspace(id:string,name:string):Workspace{
  return {format:'multiverse.project/2',id:text.parse(id),name:nameSchema.parse(name),applications:[],models:[],active:null}
}

export function renameWorkspace(w:Workspace,name:string):Workspace{
  return {...w,name:nameSchema.parse(name)}
}

const appId=(h:History)=>h.reviews[0].brief.id
function application(w:Workspace,id:string){
  const h=w.applications.find(item=>appId(item)===id)
  if(!h)throw Error('Unknown application in this project.')
  return h
}
export function activeHistory(w:Workspace):History|null{
  return w.active===null?null:application(w,w.active)
}
export function selectApp(w:Workspace,id:string):Workspace{
  application(w,id)
  return {...w,active:id}
}

// Compare complete model content at every occurrence, including the generated
// proposal models. Only actual publications and explicit additions enter the list.
export function sources(w:Workspace):Source[]{
  const seen=new Map<string,string>(),list=new Map<string,Source>()
  function check(model:Model){
    const id=key(pin(model)),value=content(model)
    if(seen.has(id)&&seen.get(id)!==value)throw Error('Conflicting model revision '+id)
    seen.set(id,value)
    return id
  }
  for(const model of w.models){
    const id=check(model)
    if(list.has(id))throw Error('Duplicate explicit model revision '+id)
    list.set(id,{model,explicit:true,consumers:[]})
  }
  for(const history of w.applications)for(const review of history.reviews){
    check(review.models[0])
    for(const model of review.models.slice(1)){
      const id=check(model)
      const source=list.get(id)??{model,explicit:false,consumers:[]}
      source.consumers.push({app:review.brief.id,id:review.id,revision:review.brief.revision})
      list.set(id,source)
    }
  }
  return [...list.values()]
}

function checked(w:Workspace){
  if(new Set(w.applications.map(appId)).size!==w.applications.length)throw Error('Duplicate application ID.')
  if(w.active===null&&w.applications.length)throw Error('Choose an active application.')
  activeHistory(w)
  sources(w)
  return w
}

export async function verifyWorkspace(input:unknown):Promise<Workspace>{
  const file=File.parse(input)
  const applications:History[]=[]
  for(const value of file.applications)applications.push(await verifyHistory(value))
  return checked({...file,applications})
}

export async function addModels(w:Workspace,input:unknown):Promise<Workspace>{
  const models=Model.array().min(1).parse(Array.isArray(input)?input:[input])
  return checked({...w,models:[...w.models,...models]})
}

export async function addApplication(w:Workspace,value:History):Promise<Workspace>{
  const h=await verifyHistory(value)
  return checked({...w,active:appId(h),applications:[...w.applications,h]})
}

function update(w:Workspace,current:History,next:History){
  return {...w,applications:w.applications.map(h=>h===current?next:h)}
}

// Cursor and draft changes share the exact verified reviews. Never admit
// imported or rebuilt reviews through this synchronous editing path.
export function focusApplication(w:Workspace,h:History):Workspace{
  const current=activeHistory(w)
  if(!current||current.reviews!==h.reviews)throw Error('The selected application changed.')
  if(h.pending){
    const note=Correction.parse(h.pending)
    selectReview(h,note.expected,note.step)
  }
  const selected=selectReview(current,h.current,h.step)
  return update(w,current,{...selected,pending:h.pending})
}

export async function replaceApplication(w:Workspace,value:History):Promise<Workspace>{
  const current=activeHistory(w)
  const h=await verifyHistory(value)
  if(!current||current.reviews.some((r,i)=>r.id!==h.reviews[i]?.id))
    throw Error('Keep the earlier revisions of the selected application.')
  return checked(update(w,current,h))
}

// This index can be shared for discovery without handing over other drafts.
export function projectIndex(w:Workspace){
  return {id:w.id,name:w.name,active:w.active,
    applications:w.applications.map(h=>{
      const {brief}=currentPacket(h).review
      return {id:brief.id,title:brief.title,revision:brief.revision,current:h.current}
    }),
    sources:sources(w).map(({model,explicit,consumers})=>({
      id:model.id,revision:model.revision,title:model.title,owner:model.owner,explicit,consumers,
      items:model.items.map(({id,title})=>({id,title}))
    }))}
}
