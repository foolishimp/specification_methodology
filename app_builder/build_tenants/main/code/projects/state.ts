import {z} from 'zod'
import {Link, Pin, Ref, findModel, key, linkKey, pin, ref, stamp, type Item, type Model} from './model.ts'

const Member=Pin.extend({stamp:z.string().regex(/^[0-9a-f]{16}$/)})
const Display=z.strictObject({
  query:z.string(),layer:z.enum(['map','list']),x:z.number(),y:z.number(),
  zoom:z.number().min(.5).max(2),scrollY:z.number().nonnegative(),focus:z.string().min(1)
})
const Patch=Display.partial()
const sameModel=(a:Pin,b:Pin)=>a.model===b.model&&a.revision===b.revision
export const View=Display.extend({active:Pin.nullable(),selection:Ref.nullable()}).refine(
  v=>!v.selection||!!v.active&&sameModel(v.active,v.selection),'The selection belongs to another model.'
)
export type View=z.infer<typeof View>
export const Project=z.strictObject({
  format:z.literal('multiverse.project/1'),id:z.string().regex(/\S/),name:z.string().regex(/\S/).max(80),
  members:z.array(Member),kept:z.array(Ref),view:View,trail:z.array(View)
}).refine(({members,kept,view,trail})=>{
  const present=(p:Pin)=>members.some(m=>sameModel(m,p))
  return new Set(members.map(key)).size===members.length&&new Set(kept.map(key)).size===kept.length
    &&kept.every(present)&&[view,...trail].every(v=>!v.active||present(v.active))
},'Duplicate reference or view outside the project.')
export type Project=z.infer<typeof Project>
type Catalog=readonly Model[]

function overview(layer:View['layer']='map'):View{
  return {query:'',layer,x:0,y:0,zoom:1,scrollY:0,focus:'location',active:null,selection:null}
}
export function createProject(id:string,name:string):Project{
  return Project.parse({format:'multiverse.project/1',id,name:name.trim(),members:[],kept:[],view:overview(),trail:[]})
}

type Recovery='outside'|'import'|'conflict'|'mapping'|null
export const cleanProfileAdvice='For imported models, use Files → Export project. Import the project and its exact source models in a clean browser profile.'

// Unverified identities can explain why a source is blocked. They can never
// supply its items or satisfy a link.
function classify(target:Pin|Ref,member:boolean,verified:Model|undefined,catalog:Catalog):Recovery{
  if(!member)return 'outside'
  if(!verified)return catalog.some(m=>sameModel(pin(m),target))?'conflict':'import'
  if('item' in target&&!verified.items.some(i=>i.id===target.item))return 'mapping'
  return null
}
export function recovery(project:Project,catalog:Catalog,target:Pin|Ref):Recovery{
  const member=project.members.find(m=>sameModel(m,target))
  return classify(target,!!member,member&&findModel(catalog,member),catalog)
}
export function problem(project:Project,catalog:Catalog,target:Pin|Ref):string|null {
  return explain(target,recovery(project,catalog,target))
}
function explain(target:Pin|Ref,action:Recovery){
  const name=target.model+' · Rev '+target.revision
  if(action==='outside')return name+' is outside this project. Add the exact revision.'
  if(action==='import')return name+' is unavailable. Use Import JSON to restore the original model file.'
  if(action==='conflict')return name+' conflicts with the copy in this library. For a built-in model, contact the model owner. '+cleanProfileAdvice
  if(action==='mapping'&&'item' in target)
    return 'Missing item '+target.item+' in '+name+'. Check the mapping with the model owner.'
  return null
}

// One operation checks each source once. Never retain the index across a
// catalog refresh, even if all the identifiers still match.
function indexProject(project:Project,catalog:Catalog){
  const models=project.members.flatMap(member=>findModel(catalog,member)??[])
  const entries=new Map<string,{item:Item,support:Link[]}>()
  for(const model of models){
    const id=(item:string)=>key(ref(pin(model),item))
    for(const item of model.items)entries.set(id(item.id),{item,support:[]})
    for(const link of model.links)
      if(link.kind!=='relation')entries.get(id(link.from))!.support.push(link)
  }
  function issue(target:Ref){
    if(entries.has(key(target)))return null
    const member=project.members.some(m=>sameModel(m,target))
    return explain(target,classify(target,member,findModel(models,target),catalog))
  }
  return {models,entries,issue}
}

type Connection={link:Link,ref:Ref,direction:'in'|'out',problem:string|null}
export function connectionPlace(to:Ref,direction:Connection['direction'],link:Link){
  return 'edge-'+key(to)+'-'+direction+'-'+linkKey(link)
}
export function connections(project:Project,catalog:Catalog,selection:Ref):Connection[]{
  const index=indexProject(project,catalog)
  if(index.issue(selection))return []
  const result:Connection[]=[]
  for(const model of index.models){
    const member=pin(model)
    for(const link of model.links){
      if(sameModel(member,selection)&&link.from===selection.item){
        result.push({link,ref:link.to,direction:'out',problem:index.issue(link.to)})
      }else if(key(link.to)===key(selection)){
        result.push({link,ref:ref(member,link.from),direction:'in',problem:null})
      }
    }
  }
  return result
}

// Inspect only support for this claim. Descriptive links and independent
// branches do not supply inputs. Do not interpret any source as a program.
export function gaps(project:Project,catalog:Catalog,selection:Ref):string[]{
  return inspectSupport(indexProject(project,catalog),selection)
}
function inspectSupport(index:ReturnType<typeof indexProject>,selection:Ref){
  const issues=new Set<string>(), visited=new Set<string>(), path=new Set<string>()
  const stack=[{target:selection,leave:false}]
  while(stack.length){
    const {target,leave}=stack.pop()!
    const id=key(target)
    if(leave){path.delete(id);continue}
    if(path.has(id))issues.add('Circular support through '+target.item+'.')
    if(visited.has(id))continue
    visited.add(id)
    const entry=index.entries.get(id)
    if(!entry){issues.add(index.issue(target)!);continue}
    const {item,support:links}=entry
    if(item.basis==='unknown')issues.add(item.title+' is unknown.')
    for(const role of item.requires??[]){
      if(!links.some(l=>l.kind==='input'&&l.input===role))issues.add(item.title+' lacks required input '+role+'.')
    }
    if(item.basis==='derived'&&!links.length&&!item.evidence.length)
      issues.add(item.title+' has no recorded input or supporting evidence.')
    path.add(id)
    stack.push({target,leave:true})
    for(const link of links)stack.push({target:link.to,leave:false})
  }
  return [...issues]
}

export function search(project:Project,catalog:Catalog,query:string){
  const term=query.trim().toLowerCase()
  const index=indexProject(project,catalog)
  return index.models.flatMap(model=>{
    return model.items.flatMap(item=>{
      const target=ref(pin(model),item.id)
      const visible=[item.title,item.kind,item.id].some(value=>value.toLowerCase().includes(term))
      const summary=item.summary.toLowerCase().includes(term)
      if(!visible&&(!summary||item.basis==='derived'&&inspectSupport(index,target).length))return []
      return [{model,item,ref:target}]
    })
  })
}

const fromFocus=z.string().min(1).optional()
const Msg=z.discriminatedUnion('type',[
  z.strictObject({type:z.literal('add'),pin:Pin}),
  z.strictObject({type:z.literal('open'),pin:z.union([Pin,Member]),fromFocus}),
  z.strictObject({type:z.literal('overview'),fromFocus}),
  z.strictObject({type:z.literal('select'),ref:Ref,fromFocus}),
  z.strictObject({type:z.literal('follow'),link:Link,fromFocus}),
  z.strictObject({type:z.literal('back')}),
  z.strictObject({type:z.literal('retrace'),steps:z.number().int().positive()}),
  z.strictObject({type:z.enum(['keep','unkeep']),ref:Ref}),
  z.strictObject({type:z.literal('view'),patch:Patch})
])
export type Msg=z.infer<typeof Msg>

// Pure navigation. Only the host can request persistence of the returned copy.
export function update(project:Project,catalog:Catalog,message:Msg):{project:Project,error?:string}{
  const {view,trail,members,kept}=project
  const refuse=(error:string)=>({project,error})
  const change=(patch:Partial<Project>)=>({project:{...project,...patch}})
  const parsed=Msg.safeParse(message)
  if(!parsed.success)return refuse('Invalid project action. Check the selection and try again.')
  const msg=parsed.data
  function visit(target:Pin|Ref|null,fromFocus?:string){
    const issue=target&&problem(project,catalog,target)
    if(issue)return refuse(issue)
    const origin={...view,focus:fromFocus??view.focus}
    const active=target&&{model:target.model,revision:target.revision}
    const selection=target&&'item' in target?target:null
    return change({trail:[...trail,origin],view:{...overview(view.layer),active,selection}})
  }
  switch(msg.type){
    case 'add':{
      if(members.some(m=>sameModel(m,msg.pin)))return refuse('That revision already belongs to this project.')
      const model=findModel(catalog,msg.pin)
      if(!model)return refuse('That revision is unavailable. Refresh the library.')
      return change({members:[...members,{...pin(model),stamp:stamp(model)}]})
    }
    case 'overview':return visit(null,msg.fromFocus)
    case 'open':return visit(msg.pin,msg.fromFocus)
    case 'select':return visit(msg.ref,msg.fromFocus)
    case 'follow':{
      const origin=view.selection
      if(!origin||problem(project,catalog,origin)||origin.item!==msg.link.from||
        !findModel(catalog,origin)?.links.some(l=>linkKey(l)===linkKey(msg.link)))
        return refuse('This connection does not belong to the current selection.')
      return visit(msg.link.to,msg.fromFocus)
    }
    case 'back':
    case 'retrace':{
      const steps=msg.type==='back'?1:msg.steps
      const at=trail.length-steps
      if(at<0)return refuse(steps===1?'No previous visit.':'That visit is no longer on this trail.')
      return change({view:trail[at],trail:trail.slice(0,at)})
    }
    case 'keep':{
      const issue=problem(project,catalog,msg.ref)
      if(issue)return refuse(issue)
      return kept.some(r=>key(r)===key(msg.ref))?{project}:change({kept:[...kept,msg.ref]})
    }
    case 'unkeep':return change({kept:kept.filter(r=>key(r)!==key(msg.ref))})
    case 'view':{
      const next=View.safeParse({...view,...msg.patch})
      return next.success?change({view:next.data}):refuse('This view change is unavailable.')
    }
  }
}
