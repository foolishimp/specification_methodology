import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {mkdtempSync,rmSync,writeFileSync,readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {sample,structure,aspects,inspect} from './check.mjs'
import {read,json,sha,local} from './io.mjs'
import {Model,findItem,pin,key,stamp} from '../../../code/projects/model.ts'
import {connectionPlace,gaps,update,recovery,search} from '../../../code/projects/state.ts'
import {initial,transition} from '../../../code/projects/host.ts'
import {load,importJSON,exportJSON,save} from '../../../code/projects/storage.ts'
import {examples} from '../../../code/projects/examples.ts'
import {publication,preview,overview} from '../../../code/projects/views.ts'
import {begin,current,step} from '../../../code/projects/play/route.ts'
import {scenario} from '../../../code/projects/play/scenario-run.ts'
import {verifyWorkspace} from '../../../code/executive/project.ts'

const record='scripts/t001-transfer/README.md'
const history='examples/self-evolution/challenge-project.json'
const {models,project}=sample()
function store(){
  const map=new Map()
  return {writes:[],get length(){return map.size},key:i=>Array.from(map.keys())[i]??null,
    getItem:k=>map.get(k)??null,setItem(k,v){this.writes.push(k);map.set(k,v)}}
}
function shelf(s){return load(examples,s)}
function imported(s,value){
  const r=importJSON(JSON.stringify(value),examples,s)
  assert.equal(r.status,'completed',r.message)
}
const id=r=>r.model+'/'+r.item
const input=()=>sample().draft.evidenceAndClaims
const events=[]
test('Interrupted save blocks a retry until readback. Replaying observed messages repeats no writes',()=>{
  const s=store()
  imported(s,models)
  imported(s,project)
  const initialShelf=shelf(s)
  const messages=[{type:'loaded',shelf:initialShelf},{type:'resume',project},
    {type:'navigate',msg:{type:'back'}},{type:'save'}]
  const fold=rows=>rows.reduce(({host,commands},message)=>{
    const result=transition(host,message)
    return {host:result,commands:commands.concat(result.commands)}
  },{host:initial,commands:[]})
  const pending=fold(messages).host
  const command=pending.commands[0]
  assert.equal(command.kind,'save')
  const lost={...s,getItem(k){
    if(s.writes.length>models.length+1)throw Error('readback interrupted')
    return s.getItem(k)
  }}
  const receipt=save(command.project,command.previous,lost)
  assert.equal(receipt.status,'completion_unknown')
  const count=s.writes.length
  messages.push({type:'receipt',command,receipt},{type:'save'})
  const stopped=fold(messages)
  assert.ok(stopped.host.uncertain)
  assert.equal(stopped.commands.filter(c=>c.kind==='save').length,1)
  messages.push({type:'refresh'},{type:'loaded',shelf:shelf(s)})
  const first=fold(messages)
  assert.equal(first.host.uncertain,null)
  assert.deepEqual(first.host.confirmed,command.project)
  assert.deepEqual(fold(JSON.parse(JSON.stringify(messages))),first)
  assert.equal(s.writes.length,count)
})
test('Trail, origin and grant edits cannot inherit the snapshot',()=>{
  const s=sample()
  s.project.view.x++
  assert.equal(inspect(s).snapshot,'invalid_basis')
  const follow=models[0].links.find(l=>l.from==='back'&&l.to.model==='apps')
  const first=update(project,models,{type:'follow',link:follow}).project
  const invalid=update(first,models,{type:'follow',link:follow})
  assert.ok(invalid.error)
  assert.deepEqual(invalid.project,first)
})
test('Real importer and exporter, checked stamps and project recovery coexist',()=>{
  const s=store()
  imported(s,models)
  imported(s,project)
  const fresh=shelf(s)
  assert.deepEqual(fresh.issues,[])
  assert.deepEqual(fresh.projects,[project])
  assert.deepEqual(project.members,models.map(m=>({...pin(m),stamp:stamp(m)})))
  assert.deepEqual(JSON.parse(exportJSON(fresh.projects[0])),project)
  const restored=models.map(m=>fresh.catalog.find(n=>key(pin(n))===key(pin(m))))
  assert.deepEqual(JSON.parse(exportJSON(restored)),models)
  for(const name of ['models','project'])imported(s,JSON.parse(read('examples/project-recovery/'+name+'.json')))
  assert.equal(shelf(s).projects.length,2)
  assert.deepEqual(gaps(project,shelf(s).catalog,project.view.selection),[])
})
test('A project is not evidence. Newer revision does not fix it. Conflicting content cannot overwrite it',()=>{
  const s=store()
  imported(s,project)
  const lens=models[0],target=project.view.selection
  imported(s,{...lens,revision:'study-2'})
  assert.equal(recovery(project,shelf(s).catalog,target),'import')
  const changed={...lens,title:'A rival story'}
  assert.equal(recovery(project,[changed],target),'conflict')
  assert.equal(importJSON(exportJSON(changed),examples,s).status,'not_effected')
  imported(s,models)
  const n=s.writes.length
  assert.equal(importJSON(exportJSON(changed),examples,s).status,'not_effected')
  assert.equal(s.writes.length,n)
  assert.equal(recovery(project,shelf(s).catalog,target),null)
  assert.equal(save({...project,name:'edit'},{...project,name:'stale'},s).status,'not_effected')
  assert.deepEqual(shelf(s).projects,[project])
})
test('Named view drops private history. An unregistered scenario has no evaluator',()=>{
  const file=publication(project,[preview(project,'Study')])
  assert.equal('trail' in file,false)
  assert.equal('kept' in file,false)
  assert.deepEqual(overview(file).trail,[])
  assert.equal(scenario('not-a-registered-sample'),null)
})
test('Playback consumes only current timer events and never mutates the original',()=>{
  const first=step(begin(project),{type:'play'},models)
  const tick={type:'tick',generation:first.generation}
  assert.equal(step(first,tick,models).index,1)
  const restarted=step(step(first,{type:'restart'},models),{type:'play'},models)
  assert.deepEqual(step(restarted,tick,models),restarted)
  assert.deepEqual(current(step(restarted,{type:'seek',index:project.trail.length},models)),project)
  assert.deepEqual(project,json('project.json'))
})
test('A derived claim fails locally when its required source disappears',()=>{
  const catalog=models.filter(m=>m.id!=='implementation')
  const pop={model:'computation',revision:'study-1',item:'pop'}
  assert.ok(gaps(project,catalog,pop).some(x=>x.includes('implementation')))
  assert.ok(!search(project,catalog,'shorten the trail').length)
  assert.ok(search(project,models,'shorten the trail').length)
  assert.deepEqual(gaps(project,catalog,project.view.selection),[])
})
test('Application review ancestry stays in the separate version 2 reader',async()=>{
  const data=JSON.parse(read(history))
  const w=await verifyWorkspace(data)
  const chain=sample().draft.relationshipsAndComposition.projection.example.ancestry
  assert.deepEqual(w.applications[4].reviews.map(r=>r.id),chain.map(r=>r.id))
  assert.equal(importJSON(JSON.stringify(data),examples,store()).status,'not_effected')
  data.applications[4].reviews[4].previous=null
  await assert.rejects(verifyWorkspace(data))
})
test('A native link can parse with a broken target. The study rejects it, a wrong type and a newer peer',()=>{
  const s=sample()
  s.models[0].links[0].to.item='absent'
  Model.parse(s.models[0])
  s.project.members[0].stamp=stamp(s.models[0])
  s.draft.model[0].stamp=s.project.members[0].stamp
  assert.throws(()=>structure(s),/Broken item/)
  const t=sample()
  t.draft.relationshipsAndComposition.relationships[0].toKind='Made up'
  assert.throws(()=>structure(t),/destination kind/)
  const u=sample()
  u.draft.relationshipsAndComposition.relationships[0].to.revision='study-2'
  assert.throws(()=>structure(u),/destination/)
})
test('All seven families and each aspect are required. Unknown blocks publication',()=>{
  for(const family of ['model','purpose','knowledge','evidenceAndClaims','identityAndBehaviour',
    'relationshipsAndComposition','assessmentAndChange']){
    const s=sample()
    delete s.draft[family]
    assert.throws(()=>structure(s),new RegExp('Missing family '+family))
  }
  for(const aspect of aspects){
    const s=sample()
    delete s.draft.identityAndBehaviour.entities[0].aspects[aspect]
    assert.throws(()=>structure(s),new RegExp('missing aspect '+aspect))
  }
  const s=sample()
  assert.deepEqual(inspect(s).unknownAspects,['observation/effort'])
  s.draft.assessmentAndChange.publication=true
  assert.throws(()=>structure(s),/cannot publish/)
  const u=sample()
  u.draft.identityAndBehaviour.entities.find(x=>x.subject.item==='effort').aspects.ambiguity={status:'absent'}
  assert.throws(()=>structure(u),/unsupported aspect ambiguity/)
})
test('Reject equivocation about a claim, source and accepted standing',()=>{
  const s=sample()
  s.draft.evidenceAndClaims.claims.push({...input().claims[0],meaning:'A second meaning'})
  assert.throws(()=>structure(s),/Equivocation/)
  const t=sample()
  t.draft.evidenceAndClaims.observations[0].source.authority='Owner of everything'
  assert.throws(()=>structure(t),/source authority/)
  const u=sample()
  u.draft.assessmentAndChange.acceptedLedger.push(input().claims[0])
  assert.throws(()=>structure(u),/accepted ledger/)
})
test('Withdraw one observation. Restore only from the original. Preserve the independent question',()=>{
  const s=sample(),control=inspect(s)
  assert.equal(control.snapshot,'satisfied')
  assert.equal(control.evidence,'satisfied')
  assert.deepEqual(control.unsupported,['observation/effort'])
  const a=inspect(s,{withhold:['observation/route']})
  assert.deepEqual(a.unsupported.sort(),['observation/count','observation/effort','observation/route'])
  assert.equal(a.observations['observation/reverse'],'available')
  assert.equal(a.observations['observation/count'],'available')
  assert.equal(a.references,'satisfied')
  const b=inspect(s,{withhold:['observation/count']})
  assert.deepEqual(b.unsupported.sort(),['observation/count','observation/effort'])
  assert.deepEqual(inspect(s),control)
})
test('Lost, moved and altered evidence differ. A real file alone does not verify a measurement',()=>{
  const s=sample()
  const missing=inspect(s,{fetch:path=>{
    if(path===record)throw Object.assign(Error('missing'),{code:'ENOENT'})
    return read(path)
  }})
  assert.equal(missing.observations['observation/count'],'missing')
  const changed=inspect(s,{fetch:path=>path===record?
    Buffer.from(read(path).toString().replace('| Tab only | 5,','| Tab only | 8,')):read(path)})
  assert.equal(changed.observations['observation/count'],'conflict')
  assert.equal(changed.observations['implementation/slice'],'available')
  const o=s.draft.evidenceAndClaims.observations.find(o=>o.subject.item==='count')
  o.measurement.value=19
  assert.equal(inspect(s).observations['observation/count'],'conflicting measurement')
  o.locator.anchor='unresolvable'
  assert.equal(inspect(s).observations['observation/count'],'unresolved locator')
})
test('Restriction, uncertain timing and changed authority never confer access',()=>{
  const s=sample()
  const affected=inspect(s,{revoked:['implementation/slice']})
  assert.equal(affected.observations['implementation/slice'],'forbidden')
  assert.ok(affected.unsupported.includes('apps/return'))
  assert.ok(!affected.unsupported.includes('observation/count'))
  const denied=()=>assert.fail('must not read sources under invalid grant')
  for(const access of ['revoked','unknown'])assert.equal(inspect(s,{access,fetch:denied}).permission.localRead,'held')
  s.draft.assessmentAndChange.grant.scope='all effects'
  const result=inspect(s,{fetch:denied})
  assert.equal(result.snapshot,'invalid_basis')
  assert.equal(result.permission.localRead,'held')
  assert.equal(result.permission.disclosure,false)
})
test('A changed interpretation needs review even with valid locators',()=>{
  const s=sample()
  s.draft.assessmentAndChange.conflicts[0].rival='The count predicts a human decision.'
  const result=inspect(s)
  assert.equal(result.structure,'satisfied')
  assert.equal(result.evidence,'satisfied')
  assert.equal(result.snapshot,'invalid_basis')
  assert.equal(result.semanticSupport,'indeterminate')
})

// Render the tenant components in memory. This cannot exercise a browser focus event.
async function renderers(){
  const dir=mkdtempSync(join(tmpdir(),'mv-render-'))
  try{
    const out=join(dir,'views.cjs')
    await build({stdin:{contents:"export {Inspector,ItemList} from './Inspector.tsx';export {ProjectMap} from './Map.tsx'",
      resolveDir:local('../../../code/projects/').pathname},platform:'node',format:'cjs',
      jsx:'automatic',outfile:out,bundle:true})
    return createRequire(import.meta.url)(out)
  }finally{rmSync(dir,{recursive:true,force:true})}
}
test('Same actions through update and host, actual Map and Inspector markup, complete return and empty refusal',async()=>{
  const {Inspector,ProjectMap,ItemList}=await renderers()
  const s=store()
  imported(s,models)
  imported(s,project)
  const checkpoint=update(project,models,{type:'view',patch:{zoom:1.25,x:17,y:-9,focus:'zoom-in'}}).project
  assert.equal(save(checkpoint,project,s).status,'completed')
  const n=s.writes.length,library=shelf(s)
  let host=transition({...initial,shelf:library},{type:'resume',project:library.projects[0]})
  assert.deepEqual(host.project,checkpoint)
  const draw=Component=>renderToStaticMarkup(createElement(Component,{s:host,send:()=>assert.fail('render dispatched')}))
  const markup=()=>draw(Inspector)+draw(ProjectMap)
  const list=draw(ItemList)
  const positions=models[0].items.map(i=>list.indexOf('<strong>'+i.title+'</strong>'))
  assert.ok(positions.every((p,i)=>p>=0&&(!i||p>positions[i-1])))
  assert.equal((list.match(/<li>/g)??[]).length,positions.length)
  function move(msg,origin){
    const before=structuredClone(host.project)
    const next=update(host.project,models,origin?{...msg,fromFocus:origin}:msg)
    assert.ifError(next.error)
    assert.deepEqual(before,host.project)
    host=transition(host,{type:'navigate',msg,origin})
    assert.deepEqual(host.project,next.project)
    const {view,trail}=host.project
    assert.deepEqual(host.commands,[{kind:'focus',place:view.focus,scrollY:view.scrollY}])
    const html=markup()
    assert.ok(html.includes('data-place="'+view.focus.replaceAll('"','&quot;')+'"'),view.focus)
    if(view.selection)assert.ok(html.includes(findItem(models,view.selection).evidence[0].source))
    events.push({index:events.length,message:{type:'navigate',msg,origin},action:msg.type,subject:view.selection,depth:trail.length,
      view,commands:host.commands,markup:sha(html)})
  }
  const route=['apps/return','computation/pop','software/update','implementation/slice','implementation/test']
  for(const destination of route){
    const here=host.project.view.selection
    const link=models.find(m=>m.id===here.model).links.find(l=>l.from===here.item&&id(l.to)===destination)
    assert.ok(link)
    const focus=connectionPlace(link.to,'out',link)
    assert.ok(draw(Inspector).includes(focus.replaceAll('"','&quot;')))
    move({type:'follow',link},focus)
    assert.equal(id(host.project.view.selection),destination)
  }
  const views=structuredClone(host.project.trail)
  while(views.length){
    const last=views.pop()
    move({type:'back'})
    assert.deepEqual(host.project.view,last)
    assert.deepEqual(host.project.trail,views)
  }
  const refused=transition(host,{type:'navigate',msg:{type:'back'}})
  assert.deepEqual(refused.project,host.project)
  assert.deepEqual(refused.commands,[])
  assert.match(refused.notice.text,/No previous visit/)
  assert.deepEqual(shelf(s).projects,[checkpoint])
  assert.equal(s.writes.length,n)
  const observation={
    runner:'tests.mjs',mode:'Node, memory store, React static markup',node:process.version,
    inputs:Object.fromEntries(['tests.mjs','project.json','models.json','evidence.json'].map(name=>
      [name,sha(readFileSync(local(name)))])),
    checkpoint,events,empty:refused.notice.text,writesAfterResume:s.writes.length-n}
  if(process.env.MV_STUDY_RECORD==='1')writeFileSync(local('replay.json'),JSON.stringify(observation,null,2)+'\n')
  else {
    const recorded=json('replay.json')
    assert.deepEqual(recorded.inputs,observation.inputs)
    assert.deepEqual(recorded.checkpoint,checkpoint)
    const state=transition({...initial,shelf:library},{type:'resume',project:checkpoint})
    const final=recorded.events.reduce((before,event)=>{
      const next=transition(before,event.message)
      assert.deepEqual(next.commands,event.commands)
      assert.deepEqual(next.project.view,event.view)
      assert.equal(next.project.trail.length,event.depth)
      return next
    },state)
    assert.deepEqual(final.project,host.project)
    assert.deepEqual(recorded.events.map(e=>e.commands),events.map(e=>e.commands))
  }
})
