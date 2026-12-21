// T-001 · REQ-UX-001/004 · Run from build_tenants/main with Node 24.
// Successful Projects host replay. Keyboard messages and focus observations are
// inputs here. tests/projects.mjs exercises the browser controls separately.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {examples} from '../../build_tenants/main/code/projects/examples.ts'
import {initial, transition, dirty, type Command, type Host, type Message} from '../../build_tenants/main/code/projects/host.ts'
import type {Link} from '../../build_tenants/main/code/projects/model.ts'
import {search, type Msg, type Project, type View} from '../../build_tenants/main/code/projects/state.ts'
import {load, save, type Store} from '../../build_tenants/main/code/projects/storage.ts'

// Preflight the participating sources at ca07ef92d546bf9c2c76353e531dc815828bdfb8.
const root=new URL('../../build_tenants/main/code/projects/',import.meta.url)
const hash=createHash('sha256')
for(const file of ['host.ts','state.ts','model.ts','storage.ts','examples.ts','runtime.tsx','Projects.tsx','Inspector.tsx','Map.tsx'])
  hash.update(readFileSync(new URL(file,root)))
assert.equal(hash.digest('hex'),'908dee5e75cd4ea96683368465862ea1db7259a2bfe752a05a593f977a5c6113','Projects sources changed')

// Fixed fixtures, independent of the reducer output. The only generated ID is injected.
const id='e6657eb3-7b60-49c3-bac9-ee371d074cb9'
const method={model:'stdo-method',revision:'1'}, builder={model:'stdo-builder',revision:'1'}
const authority={...method,item:'work-authority'}, intake={...method,item:'intake'}, owner={...method,item:'owner'}
const selection={...builder,item:'selection'}, task={...builder,item:'take-up'}, probe={...builder,item:'probe'}
const query='Authority to start'
const path:Link[]=[
  {from:'work-authority',kind:'relation',label:'applies to',to:intake},
  {from:'intake',kind:'relation',label:'asks for',to:owner},
  {from:'owner',kind:'relation',label:'informs',to:selection},
  {from:'selection',kind:'relation',label:'uses',to:task},
  {from:'take-up',kind:'evidence',label:'tested by',to:probe}
]
function edge({from,kind,label,to}:Link){
  const target=JSON.stringify([to.model,to.revision,to.item])
  return 'edge-'+target+'-out-'+JSON.stringify([from,kind,null,label,target])
}
const map:View={query:'',layer:'map',x:0,y:0,zoom:1,scrollY:0,focus:'location',active:null,selection:null}
const list:View={...map,layer:'list'}
const modelRow='list-["stdo-method","1"]', itemRow='row-["stdo-method","1","work-authority"]'
const trail:View[]=[
  {...list,focus:modelRow},
  {...list,active:method,focus:itemRow},
  {...list,active:method,selection:authority,focus:edge(path[0])},
  {...list,active:method,selection:intake,query,focus:'search'},
  {...map,active:method,selection:authority,x:48,zoom:1.25,focus:edge(path[0])},
  {...map,active:method,selection:intake,focus:edge(path[1])},
  {...map,active:method,selection:owner,focus:edge(path[2])},
  {...map,active:builder,selection,focus:edge(path[3])},
  {...map,active:builder,selection:task,focus:edge(path[4])}
]
const empty:Project={format:'multiverse.project/1',id,name:'Review',members:[],kept:[],view:map,trail:[]}
const added:Project={...empty,members:[{...method,stamp:'0b2a0a62c3da1e1c'},{...builder,stamp:'27c9155979dff342'}]}
const evidence:Project={...added,kept:[intake],view:{...map,active:builder,selection:probe,focus:'evidence'},trail}

// Only the two storage interpreters see this isolated store. The host receives
// their typed outcomes. A restart gets a new store with one serialized record.
const record='multiverse.v1.project.'+id
const writes:Project[]=[]
function memory(value:string|null=null):Store{
  return {
    get length(){return value===null?0:1},
    key:i=>i===0&&value!==null?record:null,
    getItem:key=>key===record?value:null,
    setItem(key,bytes){
      assert.equal(key,record)
      writes.push(JSON.parse(bytes))
      value=bytes
    }
  }
}
const read={kind:'load'} as const
const location={kind:'focus',place:'location'} as const
const arrive={...location,scrollY:0}
const size={width:844,height:712} // injected ResizeObserver measurement
const start:Host={
  shelf:{projects:[],catalog:[],issues:[]},project:null,confirmed:null,name:'',chosen:[],place:'location',
  dialog:null,notice:null,commands:[read],pending:null,uncertain:null,sequence:0,reading:false,size:{width:880,height:670}
}
const shelf=(projects:Project[])=>({catalog:examples,issues:[],projects})
const completed={status:'completed',message:'Saved in this browser.'} as const
const log:{message:Message,commands:Command[]}[]=[]
const order:Command['kind'][]=[]
let store=memory(), state=initial, messages=0

// Check every command boundary in order, including empty batches. No other
// command can be interpreted even if its eventual effect would be invisible.
function step(message:Message,...commands:Command[]){
  log.push(structuredClone({message,commands}))
  state=transition(state,structuredClone(message))
  assert.deepEqual(state.commands,commands,'Ordered commands at message '+(++messages)+' ('+message.type+')')
  order.push(...state.commands.map(c=>c.kind))
}
// Replay each session from its messages alone, without the storage interpreter.
function replay(){
  let current=initial
  for(const {message,commands} of log){
    current=transition(current,message)
    assert.deepEqual(current.commands,commands)
  }
  assert.deepEqual(current,state)
  log.length=0
}
function observe(projects:Project[],...commands:Command[]){
  const observed=load(examples,store)
  assert.deepEqual(observed,shelf(projects))
  step({type:'loaded',shelf:observed,restore:undefined},...commands)
}
function boot(projects:Project[]){
  state=initial
  assert.deepEqual(state,start)
  order.push('load')
  observe(projects,location)
  assert.deepEqual(state,{...start,shelf:shelf(projects),commands:[location]})
}
function assertSave(sequence:number,project:Project,previous:Project|null){
  const command={kind:'save',id:sequence,project,previous} as const
  step({type:'save'},command)
  assert.deepEqual(state.pending,command)
  const [issued]=state.commands
  assert.ok(issued.kind==='save')
  const receipt=save(issued.project,issued.previous,store)
  assert.deepEqual(receipt,completed)
  step({type:'receipt',command:issued,receipt},read)
  observe([project])
  assert.deepEqual(state,{...start,size:sequence===1?start.size:size,shelf:shelf([project]),project,confirmed:project,
    sequence,place:project.view.focus,notice:{text:completed.message,error:false},commands:[]})
  assert.equal(dirty(state),false)
  assert.equal(writes.length,sequence)
}
function focused(place:string){step({type:'focused',place})}
function visit(origin:string,msg:Msg){
  focused(origin)
  step({type:'navigate',origin,msg},arrive)
}
function adjust(control:string,patch:Extract<Msg,{type:'view'}>['patch']){
  focused(control)
  step({type:'navigate',msg:{type:'view',patch}})
}

boot([])
step({type:'name',name:'Review'})
step({type:'create'},{kind:'identity'})
step({type:'created',id},arrive)
assertSave(1,empty,null)
step({type:'shelf'},read,location)
observe([empty])
step({type:'resume',project:state.shelf.projects[0]},arrive)
assert.deepEqual(state,{...start,sequence:1,shelf:shelf([empty]),project:empty,confirmed:empty,commands:[arrive]})
step({type:'chooseAll'})
assert.deepEqual(state.chosen,[method,builder])
step({type:'add',pins:state.chosen},location)
step({type:'size',...size})
assertSave(2,added,empty)

adjust('list',{layer:'list'})
visit(modelRow,{type:'open',pin:method})
visit(itemRow,{type:'select',ref:authority})
visit(edge(path[0]),{type:'follow',link:path[0]})
focused('keep')
step({type:'navigate',msg:{type:'keep',ref:intake}},{kind:'focus',place:'keep'})
step({type:'focus',place:'search'},{kind:'focus',place:'search'}) // Ctrl+K
adjust('search',{query})
const matches=search(state.project!,state.shelf.catalog,state.project!.view.query)
assert.deepEqual(matches.map(m=>m.ref),[authority])
step({type:'navigate',origin:'search',msg:{type:'select',ref:matches[0].ref}},arrive)
adjust('map',{layer:'map'})
step({type:'size',...size})
adjust('zoom-in',{zoom:1.25})
adjust('canvas',{x:48,y:0}) // ArrowRight
for(const link of path)visit(edge(link),{type:'follow',link})
focused('jump-evidence')
step({type:'focus',place:'evidence'},{kind:'focus',place:'evidence'})
focused('evidence')
assertSave(3,evidence,added)
replay()

store=memory(store.getItem(record))
boot([evidence])
step({type:'resume',project:state.shelf.projects[0]},{kind:'focus',place:'evidence',scrollY:0})
step({type:'size',...size})
const resumed:Host={...start,size,shelf:shelf([evidence]),project:evidence,confirmed:evidence,place:'evidence',commands:[]}
assert.deepEqual(state,resumed)
assert.equal(dirty(state),false)
for(let i=trail.length-1;i>=0;i--){
  const view=trail[i]
  const focus:Command={kind:'focus',place:view.focus,scrollY:view.scrollY}
  step({type:'navigate',msg:{type:'back'}},focus)
  assert.deepEqual(state,{...resumed,place:view.focus,commands:[focus],
    project:{...evidence,view,trail:trail.slice(0,i)}},'Back '+(trail.length-i))
  assert.equal(dirty(state),true)
}
replay()
assert.deepEqual(writes,[empty,added,evidence])
assert.deepEqual(JSON.parse(store.getItem(record)!),evidence)
console.log(JSON.stringify({result:'T-001 successful host replay passed',messages,commands:order.length,
  writes:writes.length,back:trail.length,order}))
