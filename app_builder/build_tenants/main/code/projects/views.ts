// T-025 · The portable document has no implicit opening cursor. Build it from
// project fields and explicit views only, never by pruning a private record.
import {z} from 'zod'
import {Ref,findItem,key,type Model} from './model.ts'
import {Project,View,createProject,gaps,problem} from './state.ts'

const {id,name,members}=Project.shape
const {layer,x,y,zoom}=View.shape
export const NamedView=z.strictObject({
  name:z.string().trim().min(1).max(64),selection:Ref,layer,x,y,zoom
})
export type NamedView=z.infer<typeof NamedView>
const Views=NamedView.array().refine(a=>new Set(a.map(v=>v.name)).size===a.length,'Duplicate view name')
export const modelProjectFormat='multiverse.model-project/1'
export const Portable=z.strictObject({format:z.literal(modelProjectFormat),id,name,members,views:Views})
  .refine(p=>new Set(p.members.map(key)).size===p.members.length&&within(p,p.views),
    'Check the project members and shared view references.')
export type Portable=z.infer<typeof Portable>

function within(p:Pick<Project,'members'>,views:NamedView[]){
  const pins=new Set(p.members.map(key))
  return views.every(({selection:{model,revision}})=>pins.has(key({model,revision})))
}
export function publication(p:Project,views:NamedView[]):Portable{
  return Portable.parse({format:modelProjectFormat,id:p.id,name:p.name,members:p.members,views})
}
export function overview(file:Portable):Project{
  return {...createProject(file.id,file.name),name:file.name,members:file.members}
}
export function sameEdition(p:Project,file:Portable){
  const pins=(value:Pick<Project,'members'>)=>value.members.map(m=>JSON.stringify([key(m),m.stamp])).sort()
  return p.id===file.id&&JSON.stringify(pins(p))===JSON.stringify(pins(file))
}
export function preview(p:Project,name:string){
  const {selection,layer,x,y,zoom}=p.view
  return NamedView.safeParse({name,selection,layer,x,y,zoom}).data
}
export function unavailableView(p:Project,catalog:Model[],v:NamedView){
  const issue=problem(p,catalog,v.selection)
  if(issue)return issue
  const item=findItem(catalog,v.selection)
  if(item?.basis==='derived'&&gaps(p,catalog,v.selection).length)
    return 'Restore the evidence for this item before opening or sharing its view.'
}
export function visit(p:Project,v:NamedView,focus:string):Project{
  const {selection,layer,x,y,zoom}=v
  const {model,revision}=selection
  return {...p,trail:[...p.trail,{...p.view,focus}],view:{
    selection,active:{model,revision},layer,x,y,zoom,query:'',scrollY:0,focus:'location'
  }}
}

// One atomic local record protects the private cursor and the last confirmed
// set of names. Legacy private records stay readable without migration.
export type Sharing={views:NamedView[],previous:NamedView[]}
export const Local=z.union([
  Project.transform(project=>({project,views:[] as NamedView[]})),
  z.strictObject({format:z.literal('multiverse.local-project/1'),project:Project,views:Views})
    .refine(({project,views})=>within(project,views),
      'A shared view belongs to a different revision.')
    .transform(({project,views})=>({project,views}))
])
export function localRecord(project:Project,views:NamedView[]){
  return views.length?{format:'multiverse.local-project/1',project,views}:project
}
