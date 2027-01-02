// T-001 · REQ-BUILD-003, REQ-MODEL-001/003/005 and REQ-UX-001/002/004.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Model, findItem, findModel, key, pin, ref, type Item, type Link} from '../code/projects/model.ts'
import {Project, connections, createProject, gaps, problem, recovery, search, update, type Msg} from '../code/projects/state.ts'
import {exportJSON, importJSON, load, save, type Store} from '../code/projects/storage.ts'

function entry(id:string,title:string):Item {
  return {id,title,kind:'Report',summary:'Recorded '+id,basis:'observed',
    evidence:[{title:'Reading',source:'Survey '+id,detail:'Signed field notes'}]}
}
const record:Model={
  format:'multiverse.model/1',id:'record',revision:'A',title:'Survey',summary:'Check the route.',owner:'Surveyor',
  items:[entry('west','Bridge'),entry('east','Bridge')],links:[]
}
const west=ref(pin(record),'west'), east=ref(pin(record),'east')
const crossing:Link={from:'walk',label:'requires',kind:'input',to:east}
const route:Model={
  ...record,id:'map',title:'Routes',items:[entry('walk','Walk'),entry('ride','Ride'),entry('west','Bridge')],
  links:[crossing,{from:'ride',label:'documented by',kind:'evidence',to:east},
    {from:'walk',label:'see also',kind:'relation',to:west}]
}
const catalog=[route,record]
const walk=ref(pin(route),'walk'), ride=ref(pin(route),'ride')
const blank=createProject('study','  Verify crossing  ')

function replay(project:Project,messages:Msg[],models=catalog){
  for(const msg of messages){
    const result=update(project,models,msg)
    assert.equal(result.error,undefined)
    project=result.project
  }
  return project
}
function populated(models=catalog){
  return replay(blank,models.map(model=>({type:'add',pin:pin(model)})),models)
}
function fixture(){
  const data=new Map<string,string>(), writes:string[]=[]
  const store:Store={
    get length(){return data.size},
    key:i=>[...data.keys()][i]??null,
    getItem:k=>data.get(k)??null,
    setItem:(k,v)=>{writes.push(k); data.set(k,v)}
  }
  return {data,writes,store}
}

test('Exact keys survive punctuation, same labels and local IDs. Invalid identities and actions are refused',()=>{
  assert.notEqual(key({model:'a:b',revision:'c'}),key({model:'a',revision:'b:c'}))
  assert.notEqual(key(west),key(ref(pin(route),'west')))
  assert.equal(findItem(catalog,{...west,revision:'B'}),undefined)
  assert.equal(findModel([record,record],pin(record)),undefined)
  for(const invalid of [
    {...record,revision:' '},{...record,items:[...record.items,record.items[0]]},
    {...record,items:[{...record.items[0],basis:'certain'}]},
    {...route,links:[{...crossing,from:'missing'}]},{...route,links:[crossing,crossing]},
    {...route,links:[{...crossing,kind:'execute'}]},{...record,command:'launch'}
  ])assert.equal(Model.safeParse(invalid).success,false)
  assert.throws(()=>createProject('p','   '))
  const project=populated()
  for(const invalid of [
    {...project,members:[...project.members,project.members[0]]},
    {...blank,kept:[east]},{...blank,trail:[{...blank.view,active:pin(record)}]},
    {...project,view:{...blank.view,active:pin(route),selection:east}},
    {...project,view:{...blank.view,zoom:Infinity}},{...project,execute:true}
  ])assert.equal(Project.safeParse(invalid).success,false)
})

test('Search stays within members. Redirection changes the path, reordering leaves the target unchanged',()=>{
  const project=populated(), reordered={...record,items:[...record.items].reverse()}
  assert.deepEqual(search(project,catalog,' bridge ').map(hit=>hit.ref),[ref(pin(route),'west'),west,east])
  assert.deepEqual(search(project,catalog,'Nowhere'),[])
  assert.equal(search(populated([record]),catalog,'Bridge').length,2)
  assert.equal(problem(project,[route,reordered],east),null)
  assert.equal(connections(project,catalog,east).filter(c=>c.direction==='in').length,2)
  for(const target of [east,west]){
    const source={...route,links:[{...crossing,to:target}]}
    const models=[source,reordered]
    const at=replay(populated(models),[{type:'select',ref:walk}],models)
    const [edge]=connections(at,models,walk)
    assert.equal(edge.direction,'out')
    assert.equal(edge.problem,null)
    assert.deepEqual(replay(at,[{type:'follow',link:edge.link}],models).view.selection,target)
    if(target===west)assert.ok(update(at,models,{type:'follow',link:crossing}).error)
  }
})

test('One missing input withholds one conclusion. A descriptive link supplies no proof',()=>{
  const broken={...route,links:[{...crossing,to:{...east,item:'unmapped'}},...route.links.slice(1)]}
  const models=[broken,record], project=replay(populated(models),[{type:'select',ref:walk}],models)
  const [missing]=connections(project,models,walk)
  assert.match(missing.problem!,/unmapped/)
  assert.equal(recovery(project,models,missing.ref),'mapping')
  assert.match(gaps(project,models,walk).join(' '),/unmapped/)
  assert.deepEqual(gaps(project,models,ride),[])
  const rejected=update(project,models,{type:'follow',link:missing.link})
  assert.ok(rejected.error)
  assert.equal(rejected.project,project)
  const unknown={...record,items:[record.items[0],{...record.items[1],basis:'unknown' as const}]}
  const open=[route,unknown]
  assert.match(gaps(populated(open),open,walk).join(' '),/unknown/i)
  const unsupported={...route,items:[{...route.items[0],basis:'derived' as const,evidence:[]}],links:[route.links[2]]}
  const absent=[unsupported,record]
  assert.ok(gaps(populated(absent),absent,walk).length)
})

test('Deleting a declared input leaves the requirement. Labels cannot bind it or reveal a withheld claim',()=>{
  const result:Item={...route.items[0],requires:['left','right'],basis:'derived',summary:'Conclusion 736'}
  const left={...crossing,input:'left'}, right={...crossing,input:'right',to:west}
  const bound={...route,items:[result,...route.items.slice(1)],links:[left,right,route.links[1]]}
  const verified=populated([bound,record])
  const reversed={...bound,items:[{...result,requires:['right','left']},...bound.items.slice(1)],links:[...bound.links].reverse()}
  assert.equal(problem(verified,[reversed,record],walk),null)
  assert.deepEqual(gaps(verified,[reversed,record],walk),[])
  for(const links of [[right],[right,{...crossing,label:'left'}]]){
    const models=[{...bound,links},record]
    const study=populated(models)
    assert.match(gaps(study,models,walk).join(' '),/left/)
    assert.deepEqual(search(study,models,'736'),[])
    assert.deepEqual(gaps(study,models,ride),[])
  }
  for(const links of [[left,{...left,to:west}],[{...left,input:'absent'}],[{...right,kind:'relation'}]]){
    assert.equal(Model.safeParse({...bound,links}).success,false)
  }
})

test('A long chain rechecks its exact source on each search. A circular chain cannot prove itself',t=>{
  const items:Item[]=Array.from({length:100},(_,i)=>({
    ...entry(String(i),'Point '+i),basis:i?'derived':'observed',summary:'Crossing verified'
  }))
  const links=items.slice(1).map((item,i)=>({...crossing,from:item.id,to:ref(pin(record),items[i].id)}))
  const chain={...record,items,links}
  const project=populated([chain])
  const start=performance.now()
  assert.equal(search(project,[chain],'crossing verified').length,100)
  t.diagnostic('Verified and searched 100 connected claims in '+(performance.now()-start).toFixed(1)+' ms')
  const last=ref(pin(record),'99')
  assert.deepEqual(gaps(project,[chain],last),[])
  items[0].basis='unknown'
  assert.equal(search(project,[chain],'crossing verified').length,0)
  assert.match(gaps(populated([chain]),[chain],last).join(' '),/unknown/i)
  links.push({...crossing,from:'0',to:last})
  assert.match(gaps(populated([chain]),[chain],last).join(' '),/circular/i)
})

test('A fresh session restores the exact view and every visit, including two paths to one item',()=>{
  const {store,writes}=fixture()
  const path:Msg[]=[
    {type:'open',pin:pin(route),fromFocus:'routes'},
    {type:'select',ref:walk,fromFocus:'walk'},
    {type:'keep',ref:west},
    {type:'view',patch:{x:24,y:-5,zoom:1.5}},
    {type:'follow',link:crossing,fromFocus:'requires'},
    {type:'view',patch:{query:'ride',layer:'list',scrollY:80}},
    {type:'select',ref:ride,fromFocus:'match-ride'},
    {type:'follow',link:route.links[1],fromFocus:'documented-by'},
    {type:'view',patch:{focus:'proof',scrollY:34}}
  ]
  const project=replay(populated(),path)
  assert.deepEqual(project,replay(populated(),path))
  assert.deepEqual(project.trail.map(v=>v.focus),['routes','walk','requires','match-ride','documented-by'])
  assert.deepEqual(project.trail.map(v=>v.selection),[null,null,walk,east,ride])
  assert.deepEqual(project.view,{...blank.view,active:pin(record),selection:east,layer:'list',focus:'proof',scrollY:34})
  assert.deepEqual(project.kept,[west])
  assert.deepEqual(writes,[])
  assert.equal(save(project,null,store).status,'completed')
  let [restored]=load(catalog,store).projects
  assert.deepEqual(restored,project)
  for(let i=project.trail.length-1;i>=0;i--){
    restored=replay(restored,[{type:'back'}])
    assert.deepEqual(restored.view,project.trail[i])
    assert.deepEqual(restored.trail,project.trail.slice(0,i))
    assert.deepEqual(restored.kept,[west])
  }
  const unkept=replay(restored,[{type:'unkeep',ref:west}])
  assert.deepEqual(unkept.kept,[])
  assert.deepEqual(unkept.members,project.members)
  assert.equal(writes.length,1)
})

test('Refused messages leave the same state. A view patch cannot change membership or selection',()=>{
  const project=populated([route])
  const selected=replay(project,[{type:'open',pin:project.members[0]}])
  assert.deepEqual(selected.view.active,pin(route))
  for(const msg of [
    {type:'add',pin:pin(route)},{type:'add',pin:{...pin(record),revision:'B'}},
    {type:'open',pin:pin(record)},{type:'select',ref:west},{type:'keep',ref:west},
    {type:'follow',link:crossing},{type:'back'},{type:'view',patch:{zoom:0}},
    {type:'view',patch:{selection:walk}},{type:'select',ref:pin(route)},
    {type:'select',ref:walk,fromFocus:''},{type:'open',pin:walk},{type:'execute'}
  ] as Msg[]){
    const result=update(project,catalog,msg)
    assert.ok(result.error)
    assert.equal(result.project,project)
  }
})

test('Empty project and second project coexist. Competing edits and unsupported originals stay untouched',()=>{
  const {data,store,writes}=fixture()
  assert.equal(blank.name,'Verify crossing')
  assert.equal(save(blank,null,store).status,'completed')
  assert.deepEqual(load([],store).projects,[blank])
  const other=createProject('other',blank.name)
  assert.equal(save(other,null,store).status,'completed')
  assert.equal(save(populated(),blank,store).status,'completed')
  assert.equal(save({...blank,name:'stale'},blank,store).status,'not_effected')
  assert.equal(save(blank,null,store).status,'not_effected')
  assert.equal(writes.length,3)
  const damaged=writes[0]
  for(const raw of ['not JSON',JSON.stringify({...blank,format:'multiverse.project/9'}),JSON.stringify(other)]){
    data.set(damaged,raw)
    const shelf=load([],store)
    assert.deepEqual(shelf.projects,[other])
    assert.ok(shelf.issues.some(issue=>issue.includes(damaged)))
    assert.equal(save(blank,null,store).status,'not_effected')
    assert.equal(data.get(damaged),raw)
  }
})

test('Project and model files travel separately. Missing or drifted revisions never substitute',()=>{
  const {data,writes,store}=fixture()
  const project=replay(populated(),[{type:'select',ref:walk},{type:'follow',link:crossing}])
  const file=exportJSON(project)
  assert.ok(!file.includes('Signed field notes'))
  assert.equal(importJSON(file,[],store).status,'completed')
  const newer={...record,revision:'B'}
  assert.equal(importJSON(exportJSON([route,newer]),[],store).status,'completed')
  const shelf=load([],store)
  assert.deepEqual(shelf.projects,[project])
  assert.equal(recovery(project,shelf.catalog,east),'import')
  assert.equal(recovery(populated([route]),catalog,east),'outside')
  assert.match(problem(project,shelf.catalog,east)!,/record.*A/i)
  assert.match(problem(project,shelf.catalog,east)!,/import/i)
  assert.equal(problem(project,shelf.catalog,walk),null)
  assert.deepEqual(replay(project,[{type:'back'}],shelf.catalog).view.selection,walk)
  assert.equal(replay(project,[{type:'overview'}],shelf.catalog).view.active,null)
  const drift={...record,owner:'New owner'}
  assert.ok(problem(project,[route,drift],east))
  const mismatch=importJSON(exportJSON(drift),[],store)
  assert.equal(mismatch.status,'not_effected')
  assert.match(mismatch.message,/original model file/i)
  assert.doesNotMatch(mismatch.message,/profile/i)
  assert.equal(importJSON(exportJSON(record),[],store).status,'completed')
  assert.equal(problem(project,load([],store).catalog,east),null)
  assert.equal(importJSON(exportJSON(drift),[],store).status,'not_effected')
  const recordKey=writes.at(-1)!
  data.set(recordKey,'{')
  const damaged=load([],store)
  assert.equal(findModel(damaged.catalog,pin(record)),undefined)
  assert.equal(damaged.projects.length,1)
  assert.equal(damaged.catalog.length,2)
  assert.ok(damaged.issues.some(issue=>issue.includes(recordKey)))
  const blocked=importJSON(exportJSON(record),[],store)
  assert.equal(blocked.status,'not_effected')
  assert.match(blocked.message,/clean browser profile/i)
  assert.equal(data.get(recordKey),'{')
})

test('An occupied revision stays intact. Recover the exact investigation in a clean library',()=>{
  const {store,data,writes}=fixture()
  const changed={...record,owner:'Another surveyor'}
  const project=replay(populated(),[{type:'select',ref:walk},{type:'follow',link:crossing}])
  assert.equal(importJSON(exportJSON([route,changed]),[],store).status,'completed')
  assert.equal(importJSON(exportJSON(project),[],store).status,'completed')
  const before=[...data], count=writes.length
  const shelf=load([],store)
  const [copy]=shelf.projects
  assert.equal(recovery(copy,shelf.catalog,east),'conflict')
  assert.equal(recovery(copy,shelf.catalog,copy.members[1]),'conflict')
  assert.equal(recovery(copy,shelf.catalog,walk),null)
  const conflict=problem(copy,shelf.catalog,east)!
  assert.match(conflict,/record.*A.*conflict/i)
  assert.match(conflict,/Files.*Export project.*clean browser profile/i)
  assert.match(conflict,/built-in.*model owner/i)
  assert.equal(connections(copy,shelf.catalog,walk)[0].problem,conflict)
  assert.ok(gaps(copy,shelf.catalog,walk).includes(conflict))
  assert.equal(update(copy,shelf.catalog,{type:'select',ref:east}).error,conflict)
  const refused=importJSON(exportJSON(record),[],store)
  assert.equal(refused.status,'not_effected')
  assert.match(refused.message,/clean browser profile/i)
  assert.deepEqual([...data],before)
  assert.equal(writes.length,count)

  const clean=fixture().store
  assert.equal(importJSON(exportJSON(copy),[],clean).status,'completed')
  assert.equal(importJSON(exportJSON(catalog),[],clean).status,'completed')
  const restored=load([],clean)
  assert.deepEqual(restored.projects,[project])
  assert.equal(problem(project,restored.catalog,east),null)
  assert.deepEqual(gaps(project,restored.catalog,walk),[])
  assert.deepEqual([...data],before)
})

test('A built-in revision conflict needs the model owner even in a fresh profile',()=>{
  const {store,writes}=fixture()
  const result=importJSON(exportJSON(record),[{...record,owner:'Another surveyor'}],store)
  assert.equal(result.status,'not_effected')
  assert.match(result.message,/record.*A.*built-in.*model owner/i)
  assert.doesNotMatch(result.message,/clean browser profile/i)
  assert.deepEqual(writes,[])
})

test('Bad JSON, duplicate models, future formats and conflicts cause no writes. Legacy keys are ignored',()=>{
  const {data,writes,store}=fixture()
  data.set('stdo.world.v1.other','unreadable legacy record')
  for(const text of [
    '{','[]','null',JSON.stringify({format:'multiverse.model/2'}),
    JSON.stringify([route,record,record]),JSON.stringify([route,{...record,revision:2}]),
    JSON.stringify([route,{...record,owner:'other'}]),JSON.stringify({...blank,command:{type:'run'}})
  ])assert.equal(importJSON(text,[record],store).status,'not_effected')
  assert.deepEqual(writes,[])
  assert.deepEqual(load([record],store),{projects:[],catalog:[record],issues:[]})
})

test('Readback distinguishes refusal, lost response and uncertainty. Observation repeats no write',()=>{
  const {store,writes}=fixture()
  const failed={...store,setItem(){throw Error('quota')}}
  assert.equal(save(blank,null,failed).status,'not_effected')
  const lost={...store,setItem(k:string,v:string){store.setItem(k,v);throw Error('reply lost')}}
  assert.equal(save(blank,null,lost).status,'completed')
  const hidden={...store,setItem(k:string,v:string){
    store.setItem(k,v)
    hidden.getItem=()=>{throw Error('unavailable')}
  }}
  const attempted=populated()
  assert.equal(save(attempted,blank,hidden).status,'completion_unknown')
  assert.equal(save(attempted,blank,hidden).status,'not_effected')
  assert.deepEqual(load(catalog,store).projects,[attempted])
  assert.equal(writes.length,2)
})

test('Interrupted batch preserves confirmed members. An explicit repeat writes only missing revisions',()=>{
  const {store,writes}=fixture()
  const partial:Store={...store,setItem(k,v){
    if(writes.length)throw Error('quota')
    store.setItem(k,v)
  }}
  const batch=exportJSON(catalog)
  assert.equal(importJSON(batch,[],partial).status,'completion_unknown')
  assert.deepEqual(load([],store).catalog,[route])
  assert.equal(writes.length,1)
  assert.equal(importJSON(batch,[],store).status,'completed')
  assert.deepEqual(load([],store).catalog,catalog)
  assert.equal(writes.length,2)
  assert.equal(importJSON(batch,[],store).status,'completed')
  assert.equal(writes.length,2)
})

test('An inaccessible library cannot establish the identity of a new model. No write is attempted',()=>{
  const {store,writes}=fixture()
  const blocked={...store,get length():number{throw Error('access denied')}}
  assert.ok(load([record],blocked).issues.length)
  assert.equal(importJSON(exportJSON(route),[record],blocked).status,'not_effected')
  assert.deepEqual(writes,[])
})

test('One project with a conflicting stamp cannot prevent another project recovering its own source',()=>{
  const {store}=fixture()
  const original=populated([record])
  const other={...populated([{...record,owner:'Another owner'}]),id:'other'}
  assert.equal(importJSON(exportJSON(original),[],store).status,'completed')
  assert.equal(importJSON(exportJSON(other),[],store).status,'completed')
  assert.equal(importJSON(exportJSON(record),[],store).status,'completed')
  const shelf=load([],store)
  assert.equal(problem(original,shelf.catalog,east),null)
  assert.ok(problem(other,shelf.catalog,east))
})
