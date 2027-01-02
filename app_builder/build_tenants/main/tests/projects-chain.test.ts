// T-008 · A connected reading route through evidence, never a Builder run record.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {compare} from '../code/projects/compare/compare.ts'
import {initial,transition} from '../code/projects/host.ts'
import {Model,findItem,findModel,key,linkKey,ref,stamp,type Ref} from '../code/projects/model.ts'
import {begin,choices,current,describe,step} from '../code/projects/play/route.ts'
import {Project,connections,gaps,recovery,search,update} from '../code/projects/state.ts'
import {exportJSON,importJSON,load,save,type Store} from '../code/projects/storage.ts'

const read=(name:string)=>JSON.parse(readFileSync(new URL('../../../examples/build-chain/'+name+'.json',import.meta.url),'utf8'))
const models=Model.array().parse(read('models'))
const project=Project.parse(read('project'))
const target=(model:string,item:string):Ref=>({model,revision:'1',item})
const answer=target('multiverse','answer')
const route=[
  target('stdo-ux','effects'),target('builder','activation'),target('builder-computation','frames'),
  target('multiverse','ux-route'),target('multiverse','obligation'),target('multiverse','play'),
  target('multiverse-computation','step'),target('multiverse-computation','probe'),answer
]

test('Every item has a source and is reachable through exact, supported references',()=>{
  assert.equal(project.id,'build-chain')
  assert.equal(project.name,'The build chain')
  assert.deepEqual(models.map(m=>m.id).sort(),[
    'builder','builder-computation','calculus','multiverse','multiverse-computation','stdo-computation','stdo-ux'
  ])
  assert.equal(project.members.length,models.length)
  const reached=new Set<string>()
  const queue=[answer]
  while(queue.length){
    const to=queue.pop()!
    if(reached.has(key(to)))continue
    reached.add(key(to))
    for(const edge of connections(project,models,to)){
      assert.equal(edge.problem,null)
      queue.push(edge.ref)
    }
  }
  for(const member of project.members){
    assert.equal(member.revision,'1')
    const model=findModel(models,member)
    assert.ok(model)
    for(const item of model.items){
      const id=ref(member,item.id)
      assert.ok(reached.has(key(id)),key(id))
      assert.ok(item.evidence.length,key(id))
      if(item.basis!=='unknown')assert.deepEqual(gaps(project,models,id),[],key(id))
    }
  }
  for(const id of project.kept)assert.ok(findItem(models,id))
  assert.equal(findItem(models,target('multiverse','limits'))?.basis,'unknown')
  assert.equal(findItem(models,target('calculus','replay'))?.basis,'interpreted')
})

test('The nine stops follow real controls and restore focus even when all source lists are reversed',()=>{
  const visits=[...project.trail,project.view]
  assert.deepEqual(visits.map(v=>v.selection),route)
  const reversed=models.map(m=>({...m,items:m.items.toReversed(),links:m.links.toReversed()})).reverse()
  for(const catalog of [models,reversed]){
    for(const member of project.members)assert.ok(findModel(catalog,member))
    let p=project
    for(let i=route.length-1;i>0;i--){
      const before=update(p,catalog,{type:'back'}).project
      const edge=connections(before,catalog,route[i-1]).find(e=>key(e.ref)===key(route[i]))
      assert.ok(edge)
      assert.equal(before.view.focus,'edge-'+key(edge.ref)+'-'+edge.direction+'-'+linkKey(edge.link))
      const result=update(before,catalog,edge.direction==='out'?{type:'follow',link:edge.link}:{type:'select',ref:edge.ref})
      assert.equal(result.error,undefined)
      assert.deepEqual(result.project.view.selection,route[i])
      const r=step(begin(project),{type:'seek',index:i-1},catalog)
      const next=choices(r,catalog).filter(o=>o.recorded)
      assert.equal(next.length,1)
      assert.equal(next[0].problem,null)
      assert.equal(next[0].title,findItem(catalog,route[i])?.title)
      p=before
    }
    assert.equal(p.trail.length,0)
  }
})

test('The answer needs its declared observation even when the evidence item still exists',()=>{
  const source=findModel(models,answer)!
  const conclusion=findItem(models,answer)!
  assert.equal(conclusion.basis,'derived')
  assert.deepEqual(conclusion.requires?.toSorted(),['play-step','save-check','storage-check'])
  assert.deepEqual(gaps(project,models,answer),[])
  const damaged=Model.parse({...source,links:source.links.filter(l=>l.input!=='storage-check')})
  const catalog=models.map(m=>m===source?damaged:m)
  assert.equal(recovery(project,catalog,answer),'conflict')
  // Isolate a genuinely absent input from the separate changed-content check.
  const copy=Project.parse({...project,members:project.members.map(p=>p.model===source.id?{...p,stamp:stamp(damaged)}:p)})
  assert.match(gaps(copy,catalog,answer).join(' '),/lacks required input storage-check/)
  assert.equal(search(copy,catalog,conclusion.summary).length,0)
  assert.ok(findItem(catalog,target('multiverse-computation','probe')))
  assert.deepEqual(gaps(copy,catalog,target('multiverse-computation','confirm')),[])
  assert.match(describe(copy.view,copy,catalog).problem!,/storage-check/)
})

test('The section check needs all three systems. Losing an upstream source leaves the local Play result intact',()=>{
  const check=target('multiverse','projection')
  const result=findItem(models,check)
  assert.equal(result?.basis,'derived')
  const inputs=connections(project,models,check).filter(e=>e.direction==='out'&&e.link.kind==='input')
  const bindings={
    rule:route[0],response:target('stdo-computation','response'),
    terms:target('builder-computation','method'),frames:route[3]
  }
  assert.deepEqual(Object.fromEntries(inputs.map(e=>[e.link.input,e.ref])),bindings)
  assert.deepEqual(gaps(project,models,check),[])
  for(const {model} of [bindings.rule,bindings.response,bindings.terms]){
    const remaining=models.filter(m=>m.id!==model)
    assert.ok(gaps(project,remaining,check).some(g=>g.includes(model+' · Rev 1 is unavailable')))
    assert.equal(search(project,remaining,result!.summary).length,0)
    assert.deepEqual(gaps(project,remaining,answer),[])
    assert.equal(search(project,remaining,findItem(models,answer)!.summary).length,1)
  }
})

test('Removing a pinned computation leaves the unaffected rule readable and refuses a newer namesake',()=>{
  const without=models.map(m=>m.id==='multiverse-computation'?{...m,revision:'2'}:m)
  assert.match(gaps(project,without,answer).join(' '),/multiverse-computation · Rev 1 is unavailable/)
  assert.deepEqual(gaps(project,without,route[0]),[])
  const atPlay=step(begin(project),{type:'seek',index:5},without)
  const missing=choices(atPlay,without).find(c=>c.recorded)!
  assert.match(missing.problem!,/unavailable/)
  assert.equal(step(atPlay,{type:'choose',key:missing.key},without).branch,null)
})

test('Visiting Save in a branch leaves the record intact. A real save reports the working project',()=>{
  const records=new Map<string,string>(),writes:string[]=[]
  const store:Store={
    get length(){return records.size},key:i=>[...records.keys()][i]??null,getItem:id=>records.get(id)??null,
    setItem:(id,value)=>{writes.push(id);records.set(id,value)}
  }
  assert.equal(importJSON(exportJSON(project),[],store).status,'completed')
  assert.equal(importJSON(exportJSON(models),[],store).status,'completed')
  const shelf=load([],store)
  assert.deepEqual(shelf.issues,[])
  const opened=transition(transition(initial,{type:'loaded',shelf}),{type:'resume',project:shelf.projects[0]})
  assert.deepEqual(opened.project,project)
  const before=[...records]
  writes.length=0
  let replay=step(begin(opened.project!),{type:'seek',index:4},shelf.catalog)
  for(const [label,item] of [['choose Save','save'],['requests','request'],['checks','confirm']]){
    const choice=choices(replay,shelf.catalog).find(c=>c.label.endsWith(label))
    assert.ok(choice,label)
    replay=step(replay,{type:'choose',key:choice.key},shelf.catalog)
    assert.equal(current(replay).view.selection?.item,item)
  }
  const difference=compare(replay.original,replay.branch!,shelf.catalog)
  assert.equal(difference.kind,'different')
  assert.equal(difference.index,5)
  assert.deepEqual(opened.project,project)
  assert.deepEqual([...records],before)
  assert.deepEqual(writes,[])
  const changed=transition(opened,{type:'navigate',msg:{type:'back'}})
  const pending=transition(changed,{type:'save'})
  const [command]=pending.commands
  assert.equal(command.kind,'save')
  assert.deepEqual(command.previous,project)
  assert.deepEqual(command.project.view.selection,route[7])
  assert.deepEqual(writes,[])
  const receipt=save(command.project,command.previous,store)
  assert.equal(receipt.status,'completed')
  const confirmed=transition(pending,{type:'receipt',command,receipt})
  assert.deepEqual(writes,['multiverse.v1.project.build-chain'])
  assert.deepEqual(load([],store).projects,[confirmed.confirmed])
  assert.equal(save(project,project,store).status,'not_effected')
  assert.equal(writes.length,1)
})
