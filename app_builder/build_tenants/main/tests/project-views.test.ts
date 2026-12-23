// T-025 · A project can carry a chosen view without anyone's private place.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial,transition,dirty,type Host} from '../code/projects/host.ts'
import {starters} from '../code/projects/starters/catalogue.ts'
import {exportJSON,importJSON,load,save,type Store} from '../code/projects/storage.ts'
import {Portable,preview,publication} from '../code/projects/views.ts'
import {createWorkspace,verifyWorkspace} from '../code/executive/project.ts'
import {fingerprint} from '../code/executive/sidecar/investigation.ts'

function memory(){
  const records=new Map<string,string>()
  const store:Store={get length(){return records.size},key:i=>[...records.keys()][i]??null,
    getItem:id=>records.get(id)??null,setItem:(id,value)=>{records.set(id,value)}}
  return {records,store}
}
function example(key:string){
  const {project,models}=starters.find(s=>s.key===key)!.data!
  const record={...project,id:'starter.'+key+'.one'}
  const shelf={projects:[record],catalog:models,issues:[]}
  const opened=transition({...initial,shelf},{type:'resume',project:record})
  const files=transition(opened,{type:'dialog',dialog:'files'})
  return {record,models,files}
}
function publish(s:Host,name:string){
  const view=preview(s.project!,name)
  assert.ok(view)
  return transition(s,{type:'publish',view})
}
function download(s:Host){
  const [cmd]=transition(s,{type:'export',models:false}).commands
  assert.equal(cmd.kind,'download')
  return exportJSON(cmd.data)
}
for(const key of ['chain','oil-app']){
  test(key+' · a portable project discloses only approved fields, a visit is reversible',async()=>{
    const {record,models,files}=example(key)
    const marker='never export this search'
    const privateCopy={...record,view:{...record.view,query:marker,zoom:1.2,focus:'private-element',scrollY:88}}
    const first={...files,project:privateCopy}
    const before=download(first)
    assert.equal(before,download(files))
    assert.deepEqual(JSON.parse(before),{format:'multiverse.model-project/1',id:record.id,name:record.name,members:record.members,views:[]})
    const shared=publish(first,'Start here')
    assert.deepEqual(shared.commands,[])
    assert.ok(dirty(shared))
    const text=download(shared)
    const file=Portable.parse(JSON.parse(text))
    assert.equal(file.views.length,1)
    assert.equal(file.views[0].zoom,1.2)
    assert.deepEqual(file.views[0].selection,record.view.selection)
    assert.deepEqual(Object.keys(file.views[0]).sort(),['name','selection','layer','x','y','zoom'].sort())
    assert.ok(!text.includes(marker)&&!text.includes('private-element'))
    assert.equal(await fingerprint(record,models),await fingerprint(shared.project!,models))
    const other={...record,view:{...record.view,zoom:.8,query:'Reader B',focus:'search'}}
    const reader={...files,project:other,place:'search',reading:true,sequence:5}
    const received=transition(reader,{type:'read',id:5,text})
    assert.deepEqual(received.commands,[])
    assert.equal(received.project,other)
    assert.deepEqual(received.incoming,file.views)
    const visited=transition(received,{type:'visitView',view:file.views[0],incoming:true})
    assert.equal(visited.project?.view.zoom,1.2)
    assert.equal(visited.project?.view.query,'')
    assert.deepEqual(visited.commands.map(c=>c.kind),['focus'])
    const returned=transition(visited,{type:'navigate',msg:{type:'back'}})
    assert.deepEqual(returned.project,other)
    assert.equal(returned.place,'search')
    assert.equal(download(returned),before)
    const {store}=memory()
    assert.equal(importJSON(text,models,store).status,'completed')
    const shelf=load(models,store)
    assert.deepEqual(shelf.projects[0].trail,[])
    assert.equal(shelf.projects[0].view.selection,null)
    const opened=transition({...initial,shelf},{type:'resume',project:shelf.projects[0]})
    assert.equal(download(opened),text)
    assert.equal(importJSON(text,models,store).status,'not_effected')
  })
}

test('Reject extra data, missing or changed sources, mismatched copies and stale previews',()=>{
  const {files,record,models}=example('chain')
  const shared=publish(files,'Review')
  const file=JSON.parse(download(shared)),view=file.views[0]
  const bad={...file,views:[{...view,query:'private'}]}
  for(const x of [bad,{...file,trail:[]},{...file,views:[view,view]},
    {...file,views:[{...view,selection:{...view.selection,revision:'other'}}]}]){
    assert.ok(!Portable.safeParse(x).success)
    const {store,records}=memory()
    assert.equal(importJSON(JSON.stringify(x),models,store).status,'not_effected')
    assert.equal(records.size,0)
  }
  for(const x of [bad,{...file,id:'different'},{...file,members:file.members.slice(1)},
    {...file,members:file.members.map((m:any)=>({...m,stamp:'0000000000000000'}))}]){
    const result=transition({...files,reading:true},{type:'read',id:0,text:JSON.stringify(x)})
    assert.ok(result.notice?.error)
    assert.equal(result.incoming,undefined)
    assert.deepEqual(result.commands,[])
  }
  const missing={...shared,shelf:{...files.shelf,catalog:models.filter(m=>m.id!==view.selection.model)}}
  for(const m of [{type:'visitView',view},{type:'publish',view:{...view,name:'No source'}}] as const){
    const invalid=transition(missing,m)
    assert.equal(invalid.project,record)
    assert.ok(invalid.notice?.error)
  }
  assert.ok(transition(shared,{type:'publish',view}).notice?.error)
  assert.ok(transition(shared,{type:'publish',view:{...view,name:'Stale',zoom:.5}}).notice?.error)
  assert.ok(transition(shared,{type:'visitView',view:{...view,zoom:.5}}).notice?.error)
  const moved={...shared,project:{...record,view:{...record.view,zoom:1.5}}}
  const updated=transition(moved,{type:'publish',view:{...view,zoom:1.5},previous:view})
  assert.equal(updated.views[0].zoom,1.5)
  assert.ok(transition(updated,{type:'retire',view}).notice?.error)
  const retired=transition(updated,{type:'retire',view:updated.views[0]})
  assert.deepEqual(retired.views,[])
  assert.deepEqual(retired.project,moved.project)
})

test('A stale private save cannot remove named views even with an identical private cursor',()=>{
  const {store,records}=memory()
  const {record,models,files}=example('chain')
  assert.equal(save(record,null,store).status,'completed')
  const shared=publish(files,'Review')
  const pending=transition(transition(shared,{type:'close'}),{type:'save'})
  const [command]=pending.commands
  assert.equal(command.kind,'save')
  assert.equal(save(command.project,command.previous,store,command.sharing).status,'completed')
  const before=[...records]
  assert.equal(save(record,record,store).status,'not_effected')
  assert.deepEqual([...records],before)
  const shelf=load(models,store)
  const reopened=transition({...initial,shelf},{type:'resume',project:shelf.projects[0]})
  assert.equal(download(reopened),download(shared))
  assert.equal(publication(record,[]).views.length,0)
})

test('Uncertain local writes compare both the private place and shared views on refresh',()=>{
  const {record,models,files}=example('chain')
  const {store,records}=memory()
  assert.equal(save(record,null,store).status,'completed')
  const open=publish(files,'Pinned answer')
  const request=transition(transition(open,{type:'close'}),{type:'save'})
  const [command]=request.commands
  assert.equal(command.kind,'save')
  const blocked=save(command.project,command.previous,{...store,setItem(){throw Error('denied')}},command.sharing)
  assert.equal(blocked.status,'not_effected')
  assert.equal(records.size,1)
  assert.deepEqual(load(models,store).projects,[record])
  let didWrite=false
  const uncertain=save(command.project,command.previous,{...store,
    getItem:key=>{if(didWrite)throw Error('lost reply');return store.getItem(key)},
    setItem:(k,v)=>{store.setItem(k,v);didWrite=true}
  },command.sharing)
  assert.equal(uncertain.status,'completion_unknown')
  const held=transition(request,{type:'receipt',command,receipt:uncertain})
  assert.equal(transition(held,{type:'save'}).commands.length,0)
  const restored=transition(held,{type:'loaded',shelf:load(models,store)})
  assert.equal(restored.uncertain,null)
  assert.ok(!dirty(restored))
  assert.equal(download(restored),download(open))
  const wrong=transition(held,{type:'loaded',shelf:{projects:[record],catalog:models,issues:[]}})
  assert.ok(wrong.notice?.error)
  assert.ok(dirty(wrong))
})

test('Missing support withholds a shared conclusion and keeps independent source views available',()=>{
  const {files,record,models}=example('chain')
  const view=preview(record,'The answer')!
  const file=publication(record,[view])
  const remaining=models.filter(m=>m.id!=='multiverse-computation')
  const state={...files,shelf:{...files.shelf,catalog:remaining},incoming:file.views}
  const refused=transition(state,{type:'visitView',view,incoming:true})
  assert.ok(refused.notice?.error)
  assert.deepEqual(refused.commands,[])
  const rule=preview({...record,view:record.trail[0]},'The rule')!
  const allowed=transition({...state,incoming:[rule]},{type:'visitView',view:rule,incoming:true})
  assert.deepEqual(allowed.project?.view.selection,rule.selection)
  assert.equal(allowed.dialog,null)
})

test('Application histories and portable model projects have distinct formats even for the same ID',async()=>{
  const {record,models}=example('chain')
  const file=publication(record,[preview(record,'Start')!])
  const app=createWorkspace(record.id,record.name)
  assert.equal(app.format,'multiverse.project/2')
  assert.ok(!Portable.safeParse(app).success)
  assert.ok(!Portable.safeParse({...file,format:app.format}).success)
  const {store,records}=memory()
  assert.equal(importJSON(JSON.stringify(app),models,store).status,'not_effected')
  assert.equal(records.size,0)
  await assert.rejects(verifyWorkspace(file))
  assert.deepEqual(await verifyWorkspace(app),app)
})
