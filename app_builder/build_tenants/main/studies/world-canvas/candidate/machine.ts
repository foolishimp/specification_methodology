import {z} from 'zod'
import {World,WorldTrace,emptyWorld,exampleWorld,makeNode,evaluateWorld,ports,bindingIssue,describe} from '../../../code/world.ts'
import type {WorldNode} from '../../../code/world.ts'

const key=z.string().regex(/^[a-zA-Z][a-zA-Z0-9-]{0,60}$/)
const title=z.string().min(1).max(120).refine(s=>!!s.trim())
const revision=z.number().int().positive()
const single=z.strictObject({id:key,name:title,skin:key,world:World,revision})
export type Blueprint=z.infer<typeof single>|{
  id:string;name:string;skin:'assembly';revision:number;composition:App
}
// Exactly one source per definition. Older flat assemblies remain ordinary worlds.
const definition:z.ZodType<Blueprint>=z.lazy(()=>z.union([single,z.strictObject({
  id:key,name:title,skin:z.literal('assembly'),revision,composition:machine
})]))
const patch=z.strictObject({node:title,key:title,value:z.string().max(16000)})
const unit=z.strictObject({id:key,name:title,model:definition,x:z.number().finite(),y:z.number().finite(),changes:z.array(patch)})
const wireShape=z.strictObject({source:key,output:title,target:key,node:title,port:z.number().int().nonnegative()})
const machine=z.strictObject({id:key,name:title,revision,units:z.array(unit).max(64),wires:z.array(wireShape).max(512)})
export type App=z.infer<typeof machine>
export type Unit=z.infer<typeof unit>
export type Wire=z.infer<typeof wireShape>
export const empty=(id:string,name:string):App=>({id,name,revision:1,units:[],wires:[]})

export function blueprint(id:string) {
  const world=exampleWorld(id)
  return single.parse({id,name:world.name,skin:id,world,revision:1})
}

function requireItem<T>(item:T|undefined,message:string):T {
  if (item===undefined) throw Error(message)
  return item
}
type Graph={
  world:World
  address:Record<string,Record<string,string>>
  routes:Record<string,string[]>
}
const compiled=new WeakMap<App,Graph>()
function composition(app:App):Graph {
  if(!app.units.length)throw Error('A reusable composition needs a component')
  let graph=compiled.get(app)
  if(!graph){
    graph=assemble(app)
    compiled.set(app,graph)
  }
  return graph
}
export function worldOf(model:Blueprint):World {
  return 'composition' in model?composition(model.composition).world:model.world
}
export function materialize(u:Unit):World {
  const world=structuredClone(worldOf(u.model))
  for (const edit of u.changes) {
    const n=requireItem(world.nodes.find(n=>n.id===edit.node),'Missing parameter owner')
    if(!Object.hasOwn(n.params,edit.key)) throw Error('No such parameter on this operation')
    n.params[edit.key]=edit.value
    n.basis='assumed'
    n.source='Local input for '+u.name
  }
  return World.parse(world)
}

function validateGraph(world:World) {
  const nodes=new Map(world.nodes.map(n=>[n.id,n]))
  const done=new Set<string>(),pending=new Set<string>()
  function visit(id:string) {
    if (done.has(id)) return
    if (pending.has(id)) throw Error('This connection creates a cycle')
    const node=requireItem(nodes.get(id),'Missing source '+id)
    pending.add(id)
    for (const [i,input] of node.inputs.entries()) {
      const issue=bindingIssue(node,i,requireItem(nodes.get(input),'Missing input '+input))
      if (issue) throw Error(issue)
      visit(input)
    }
    if (node.inputs.length!==ports(node.kind).length) throw Error('Incomplete ports on '+node.name)
    done.add(id)
  }
  for (const n of world.nodes) visit(n.id)
  for (const id of world.outputs) visit(id)
  if (world.nodes.length && !world.outputs.length) throw Error('Select a model output')
}

// A reference to a supplying operation preserves its address. A placement owns fresh addresses.
export function assemble(app:App):Graph {
  const worlds=new Map(app.units.map(u=>[u.id,materialize(u)]))
  if (worlds.size!==app.units.length) throw Error('Duplicate instance identity')
  if ([...worlds.values()].reduce((n,w)=>n+w.nodes.length,0)>64)
    throw Error('This application exceeds 64 operations. Start another application on the same canvas.')
  const address:Record<string,Record<string,string>>=Object.create(null)
  const routes:Graph['routes']=Object.create(null)
  const lookup=new Map<string,WorldNode>()
  const world={...emptyWorld(app.id),name:app.name,purpose:'Evaluate the declared outputs of '+app.name}
  for (const {id,model} of app.units) {
    const w=worlds.get(id)!
    const child='composition' in model?composition(model.composition):null
    // The evaluator breaks scheduling ties by lexical ID. Preserve that order
    // under each new owner, independently of the node array's storage order.
    const ordered=child?w.nodes.map(n=>n.id).sort():w.nodes.map(n=>n.id)
    const ids=address[id]=Object.fromEntries(ordered.map((key,i)=>
      [key,id+':'+(child?String(i).padStart(2,'0'):i)]))
    const at=(key:string)=>requireItem(Object.hasOwn(ids,key)?ids[key]:undefined,'Unresolved item '+key)
    for (const n of w.nodes) {
      const copy={...n,id:at(n.id),inputs:n.inputs.map(at)}
      routes[copy.id]=[id,...(child?child.routes[n.id]:[n.id])]
      lookup.set(copy.id,copy)
      world.nodes.push(copy)
    }
    world.outputs.push(...w.outputs.map(at))
    world.links.push(...w.links.map(l=>({...l,from:at(l.from),to:at(l.to)})))
  }
  const supplied=new Set<string>()
  for (const w of app.wires) {
    const source=worlds.get(w.source)
    if (!source?.outputs.includes(w.output)||w.source===w.target) throw Error('Choose an exposed output on another instance in this app')
    const target=requireItem(lookup.get(address[w.target]?.[w.node]),'Unknown destination')
    const from=requireItem(lookup.get(address[w.source]?.[w.output]),'Unknown supplier')
    const slot=target.id+'/'+w.port
    if(supplied.has(slot)) throw Error('Two bindings for the same input')
    const mismatch=bindingIssue(target,w.port,from)
    if(mismatch) throw Error(mismatch)
    supplied.add(slot)
    target.inputs[w.port]=from.id
  }
  const checked=World.parse(world)
  validateGraph(checked)
  return {world:checked,address,routes}
}

function change(a:App,changes:Partial<Pick<App,'units'|'wires'|'name'>>) {
  const next=machine.parse({...a,...changes,revision:a.revision+1})
  assemble(next)
  return next
}
export function instantiate(a:App,model:Blueprint,id:string,x:number,y:number) {
  const base=model.name.slice(0,108)
  let name=base,serial=1
  while(a.units.some(u=>u.name===name)) name=base+' '+(++serial)
  return change(a,{units:[...a.units,{id,x,y,name,model,changes:[]}]})
}
export function revise(a:App,id:string,node:string,key:string,value:string) {
  const u=requireItem(a.units.find(i=>i.id===id),'Unknown instance')
  const changes=u.changes.filter(p=>p.node!==node||p.key!==key)
  const n=requireItem(worldOf(u.model).nodes.find(n=>n.id===node),'Missing parameter')
  if (!Object.hasOwn(n.params,key)) throw Error('Unknown parameter')
  if (n.params[key]!==value) changes.push({node,key,value})
  return change(a,{units:a.units.map(i=>i===u?{...u,changes}:i)})
}
export function rename(a:App,name:string,id?:string) {
  return id ? change(a,{units:a.units.map(u=>u.id===id?{...u,name}:u)}) : change(a,{name})
}
export function remove(a:App,id:string) {
  if (a.wires.some(w=>w.source===id)) throw Error('Disconnect this supplier from its consumers before removal.')
  return change(a,{units:a.units.filter(u=>u.id!==id),wires:a.wires.filter(w=>w.target!==id)})
}
const keep=(a:App,target:string,node:string,port:number)=>a.wires.filter(w=>w.target!==target||w.node!==node||w.port!==port)
export function unwire(a:App,target:string,node:string,port:number) {
  return change(a,{wires:keep(a,target,node,port)})
}
export function wire(a:App,w:Wire) {
  return change(a,{wires:[...keep(a,w.target,w.node,w.port),w]})
}

export function operationName(model:Blueprint,node:WorldNode){
  if(!('composition' in model))return node.name
  const app=model.composition
  const path=placements(app,composition(app).routes[node.id])
  const names=path.map(u=>u.name)
  if(names.at(-1)!==node.name)names.push(node.name)
  return names.join(' › ')
}

export function connections(a:App,target:string) {
  const me=requireItem(a.units.find(u=>u.id===target),'Unknown destination')
  const outputs=a.units.filter(u=>u!==me).flatMap(u=>{
    const world=materialize(u)
    return world.nodes.filter(n=>world.outputs.includes(n.id)).map(n=>({u,n}))
  })
  return materialize(me).nodes.flatMap(n=>ports(n.kind).map((p,port)=>({
    node:n.id,port,label:operationName(me.model,n)+' · '+p.label,local:n.inputs[port],
    sources:outputs.filter(source=>!bindingIssue(n,port,source.n)).map(({u,n:out})=>({
      source:u.id,output:out.id,label:u.name+' · '+operationName(u.model,out)
    }))
  })))
}

export function duplicate(a:App,id:string,name:string,dx:number,dy:number):App {
  const ids=new Map(a.units.map((u,i)=>[u.id,id+'-u'+(i+1)]))
  const next=machine.parse({id,name,revision:1,
    units:a.units.map(u=>({...u,id:ids.get(u.id),x:u.x+dx,y:u.y+dy})),
    wires:a.wires.map(w=>({...w,source:ids.get(w.source),target:ids.get(w.target)}))})
  assemble(next)
  return next
}
export function modelFrom(app:App,id:string,name:string):Blueprint {
  if (!app.units.length) throw Error('Place a model first')
  const snapshot={id,name,skin:'assembly',revision:1,composition:app}
  checkNesting(snapshot)
  const model=definition.parse(snapshot)
  worldOf(model)
  return model
}
export function run(app:App) {
  if (!app.units.length) throw Error('Place a model before running the application')
  const graph=assemble(app)
  return {app:structuredClone(app),graph,trace:evaluateWorld(graph.world)}
}
export type Run=ReturnType<typeof run>
export const owner=(r:Run,step:string)=>r.app.units.find(u=>u.id===r.graph.routes[step]?.[0])

export function placements(app:App,route:string[]):Unit[]{
  const path:Unit[]=[]
  for(const id of route.slice(0,-1)){
    const u=requireItem(app.units.find(u=>u.id===id),'Unresolved operation owner')
    path.push(u)
    if('composition' in u.model)app=u.model.composition
  }
  return path
}
export const details=(kind:string)=>describe(kind)

export type Project={name:string;apps:App[];library:Blueprint[];runs:Run[]}
const document=z.strictObject({
  format:z.literal('multiverse.canvas-study/1'),name:title,apps:z.array(machine).min(1),
  library:z.array(definition),runs:z.array(z.strictObject({app:machine,trace:WorldTrace}))
})
export function encode(p:Project) {
  return JSON.stringify({format:'multiverse.canvas-study/1',name:p.name,apps:p.apps,library:p.library,
    runs:p.runs.map(({app,trace})=>({app,trace}))})
}
// Bound recursive input before parsing it. The graph's 64-operation bound
// alone cannot bound a chain of one-component wrappers.
function checkNesting(value:unknown,level=0):void {
  if(!value||typeof value!=='object')return
  if(level>64)throw Error('Composition exceeds 64 nested levels')
  if(Array.isArray(value)){for(const item of value)checkNesting(item,level);return}
  for(const [k,item] of Object.entries(value))checkNesting(item,level+Number(k==='composition'))
}
// A recorded trace is data for inspection. Reopening never evaluates it.
export function decode(json:string):Project {
  const raw=JSON.parse(json)
  checkNesting(raw)
  const {name,apps,library,runs}=document.parse(raw)
  const unique=(ids:string[])=>new Set(ids).size===ids.length
  if (!unique(apps.map(a=>a.id)) || !unique(library.map(m=>m.id)) ||
      !unique(apps.flatMap(a=>a.units.map(u=>u.id)))) throw Error('Duplicate project identity')
  // One definition per (application, revision) across live and historical
  // records. Only the outer canvas coordinates can move without an edit.
  const definitions=new Map<string,App>()
  function checkRevision(a:App){
    const key=a.id+':'+a.revision,prior=definitions.get(key)
    if(!prior)definitions.set(key,a)
    else {
      const content=(app:App)=>JSON.stringify({...app,units:app.units.map(({x,y,...unit})=>unit)})
      if(content(prior)!==content(a))throw Error('Run and recorded definition disagree')
    }
    return assemble(a)
  }
  for (const a of apps) checkRevision(a)
  for (const model of library) validateGraph(worldOf(model))
  return {name,apps,library,runs:runs.map(({app,trace})=>{
    const present=apps.find(a=>a.id===app.id)
    if (!present || present.revision<app.revision) throw Error('Unknown run owner')
    const graph=checkRevision(app)
    if (!trace.steps.length || !unique(trace.steps.map(s=>s.id))) throw Error('Empty or repeated trace step')
    const addresses=new Set(trace.steps.map(s=>s.id))
    if (graph.world.outputs.some(id=>!addresses.has(id))) throw Error('Unrecorded output')
    for (const step of trace.steps) {
      const n=graph.world.nodes.find(x=>x.id===step.id)
      if (!n || n.kind!==step.kind || JSON.stringify(n.inputs)!==JSON.stringify(step.inputs))
        throw Error('Trace does not describe this application')
    }
    return {app,graph,trace}
  })}
}

export function custom(id:string,name:string,purpose:string,operation:string,unit:string):Blueprint {
  if (!['measure','add','subtract','ratio'].includes(operation)) throw Error('Choose a measure operation')
  if (!unit.trim()||!purpose.trim()) throw Error('Enter a purpose and a unit')
  const world={...emptyWorld(id),name,purpose}
  const measure=(key:string,label:string):WorldNode=>({
    ...makeNode('measure@1/measure',key,label),params:{unit,value:'1'},source:'Local draft',claim:purpose,basis:'assumed'
  })
  world.nodes.push(measure('first',operation==='measure'?name:'First input'))
  if(operation!=='measure') {
    world.nodes.push(measure('second','Second input'),{
      ...makeNode('measure@1/'+operation,'total',name),inputs:['first','second'],source:'Local draft',claim:purpose,basis:'assumed'
    })
  }
  world.outputs.push(world.nodes.at(-1)!.id)
  validateGraph(world)
  return single.parse({id,name,skin:'assembly',revision:1,world})
}
