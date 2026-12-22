// T-002 · A starter is a visit, not an import.
import assert from 'node:assert/strict'
import {cpSync,mkdtempSync,readFileSync,rmSync,symlinkSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {test} from 'node:test'
import {examples} from '../code/projects/examples.ts'
import {initial, transition, dirty, type Host} from '../code/projects/host.ts'
import {findItem, key, pin, type Model} from '../code/projects/model.ts'
import {createProject, type Project} from '../code/projects/state.ts'
import type {Shelf} from '../code/projects/storage.ts'
import {scenarioFor,starters} from '../code/projects/starters/catalogue.ts'

const file=(path:string)=>JSON.parse(readFileSync(new URL('../../../examples/'+path+'.json',import.meta.url),'utf8'))
const library:Shelf={catalog:examples,projects:[],issues:[]}
const id='00000000-0000-4000-8000-000000000001'
const shelf=(contents=library)=>transition(initial,{type:'loaded',shelf:contents})
const begin=(starter:string,contents=library,uuid=id)=>{
  const request=transition(shelf(contents),{type:'start',starter})
  assert.deepEqual(request.commands,[{kind:'starter',starter}])
  return transition(request,{type:'started',starter,id:uuid,shelf:contents})
}
test('One catalogue keeps the existing copy identities and declares the provenance of the two cases',()=>{
  const rows=file('starters')
  assert.deepEqual(starters.map(s=>s.key),rows.map((r:{key:string})=>r.key))
  assert.deepEqual(starters.slice(0,2).map(({key,provenance})=>[key,provenance]),
    [['chain','Real case'],['oil-app','App construction']])
  for(const [name,title] of [['chain','The build chain'],['stdo','STDO investigation'],
    ['recovery','Project recovery'],['roadmap','Multiverse roadmap'],['workstreams','Parallel work']]){
    const saved=begin(name).project!
    assert.equal(saved.id,'starter.'+name+'.'+id)
    assert.equal(saved.name,title)
  }
  assert.deepEqual(begin('stdo').project!.view.selection,{model:'stdo-method',revision:'1',item:'work-authority'})
})

for(const {key:starter,folder,project:embedded} of file('starters')){
  test(starter+' opens the pinned investigation without a write and resumes only its own sources',()=>{
    const state=begin(starter)
    assert.deepEqual(begin(starter),state)
    assert.deepEqual(state.commands,[{kind:'focus',place:'location',scrollY:0}])
    assert.ok(dirty(state))
    const project=state.project!
    assert.equal(state.confirmed,null)
    const models=folder?file(folder+'/models'):examples
    const source=folder?file(folder+'/project'):embedded
    assert.ok(findItem(state.shelf.catalog,source.view.selection))
    const binding=starters.find(s=>s.key===starter)?.scenario
    assert.equal(project.id,'starter.'+starter+'.'+(binding?binding.token+'.':'')+id)
    assert.deepEqual(project,{...source,id:project.id})
    assert.deepEqual(transition(state,{type:'export',models:true}).commands,[{kind:'download',name:'models.json',data:models}])
    assert.deepEqual(transition(state,{type:'export',models:false}).commands,[{kind:'download',name:'project.json',data:project}])
    const save=transition(state,{type:'save'})
    assert.deepEqual(save.commands,[{kind:'save',id:1,project,previous:null}])
    const stored={...library,projects:[project]}
    const resumed=transition(shelf(stored),{type:'resume',project})
    assert.ok(!dirty(resumed))
    assert.deepEqual(resumed.project,project)
    assert.deepEqual(resumed.shelf.catalog,state.shelf.catalog)
    assert.deepEqual(transition(resumed,{type:'loaded',shelf:stored}).shelf.catalog,state.shelf.catalog)
    assert.notEqual(begin(starter,stored,id.slice(0,-1)+'2').project!.id,project.id)
    assert.equal(begin(starter,stored).project,null)
    assert.deepEqual(library.catalog,examples)
  })
}

test('Exact sources are reused. A conflicting, unreadable or duplicate revision cannot be replaced by a starter',()=>{
  const models:Model[]=file('project-recovery/models')
  const imported={...library,catalog:[...examples,...models]}
  assert.equal(begin('recovery',imported).shelf.catalog.length,imported.catalog.length)
  const occupied={...models[0],owner:'Other owner'}
  for(const conflict of [
    {...library,catalog:[...examples,occupied]},
    {...imported,catalog:[...imported.catalog,models[0]]},
    {...library,issues:['multiverse.v1.model.'+key(pin(models[0]))+' · Cannot read this record.']}
  ]){
    const state=begin('recovery',conflict)
    assert.equal(state.project,null)
    assert.deepEqual(state.commands,[])
    assert.ok(state.notice?.error)
    assert.match(state.notice.text,/conflict|verify/i)
    assert.deepEqual(state.shelf,conflict)
    assert.ok(begin('roadmap',conflict).project)
  }
  const opened=begin('recovery')
  const reading=transition(opened,{type:'file',file:new File([''],'changed.json')})
  const read=transition(reading,{type:'read',id:reading.sequence,text:JSON.stringify(occupied)})
  assert.deepEqual(read.commands,[])
  assert.ok(read.notice?.error)
  assert.equal(read.project,opened.project)
})

test('A scenario needs the exact registered design and record. A matching name or partial set cannot grant it',()=>{
  const s=begin('oil-app'),app=s.project!
  const choice=scenarioFor(app,s.shelf)
  assert.ok(choice&&'data' in choice)
  const {models,project}=choice.data
  assert.deepEqual(project,file('oil-power/project'))
  assert.deepEqual(models,file('oil-power/models'))
  assert.equal(choice.sample,file('oil-power/inputs').id)
  assert.ok(models.every(m=>!s.shelf.catalog.some(c=>key(pin(m))===key(pin(c)))))
  assert.deepEqual(transition(s,{type:'export',models:true}).commands[0],
    {kind:'download',data:file('oil-app/models'),name:'models.json'})
  for(const p of [file('oil-app/project'),{...app,id:'other'},begin('chain').project!])
    assert.equal(scenarioFor(p,s.shelf),undefined)
  for(const changed of [
    {...app,id:'starter.oil-app.stale.'+id},
    {...app,members:app.members.slice(1)},
    {...app,members:[...app.members,project.members[0]]},
    {...app,members:app.members.map(m=>({...m,stamp:'0000000000000000'}))}
  ])assert.ok(!scenarioFor(changed,s.shelf)?.data)
  const conflict={...library,catalog:[...library.catalog,{...models[0],owner:'Other'}]}
  const open=begin('oil-app',conflict)
  assert.ok(open.project)
  assert.match(scenarioFor(open.project,open.shelf)?.error??'',/conflict/i)
  assert.equal(scenarioFor(app,{...s.shelf,catalog:[...s.shelf.catalog,...models]})?.data?.project.id,project.id)
})

test('Importing the original project alone or using a matching name cannot activate bundled sources',()=>{
  const original:Project=file('project-recovery/project')
  for(const project of [original,{...original,id:'other'}]){
    const resume=transition(shelf(),{type:'resume',project})
    assert.deepEqual(resume.shelf.catalog,examples)
    assert.match(resume.notice!.text,/unavailable/)
  }
  const empty:Host=transition(shelf(),{type:'resume',project:createProject('one','Project recovery')})
  assert.deepEqual(transition(empty,{type:'chooseAll'}).chosen,examples.map(pin))
  assert.deepEqual(transition(empty,{type:'start',starter:'recovery'}).commands,[])
  assert.equal(transition(empty,{type:'started',starter:'recovery',id,shelf:library}).project,empty.project)
  assert.ok(begin('missing').notice?.error)
})

test('A different catalogue can pair arbitrary projects or omit the record without disabling the design',async t=>{
  const temp=mkdtempSync(join(tmpdir(),'mv-catalogue-'))
  t.after(()=>rmSync(temp,{recursive:true,force:true}))
  const main=join(temp,'build_tenants/main')
  cpSync(new URL('../code',import.meta.url),join(main,'code'),{recursive:true})
  cpSync(new URL('../../../examples',import.meta.url),join(temp,'examples'),{recursive:true})
  symlinkSync(new URL('../node_modules',import.meta.url),join(main,'node_modules'),'dir')
  writeFileSync(join(main,'package.json'),JSON.stringify({type:'module'}))
  const entry=(key:string,folder:string)=>({key,folder:'roadmap',question:'Can I inspect the example?',scenario:{folder}})
  writeFileSync(join(temp,'examples/starters.json'),JSON.stringify([
    entry('notes','project-recovery'),entry('absent','no-such-folder'),entry('self','roadmap'),entry('unsafe','../outside')
  ]))
  const api=await import(pathToFileURL(join(main,'code/projects/starters/catalogue.ts')).href)
  for(const name of ['notes','absent','self','unsafe']){
    const {project}=api.startCopy(name,id,library)
    assert.deepEqual(project.members,file('roadmap/project').members)
    const result=api.scenarioFor(project,api.forProject(library,project))
    if(name==='notes'){
      assert.deepEqual(result.data.project,file('project-recovery/project'))
      assert.equal(result.sample,undefined)
    }else{
      assert.equal(result.data,undefined)
      assert.match(result.error,/unavailable/)
    }
  }
})
