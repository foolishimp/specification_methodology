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
import {createProject, gaps, type Project} from '../code/projects/state.ts'
import controls from '../design/editor/controls.json' with {type:'json'}
import type {Shelf} from '../code/projects/storage.ts'
import {scenarioFor,starters} from '../code/projects/starters/catalogue.ts'

const file=(path:string)=>JSON.parse(readFileSync(new URL('../../../examples/'+path+'.json',import.meta.url),'utf8'))
const library:Shelf={catalog:examples,projects:[],issues:[]}
const id='00000000-0000-4000-8000-000000000001'
test('Canvas controls links the Lean revisions and the four actual inputs of the application',()=>{
  const models:Model[]=file('canvas-controls/models')
  const project:Project=file('canvas-controls/project')
  const {models:{application,...roles},owner,revision}=controls.rules
  const app=models.find(m=>m.id===application)!
  const current=Number(revision.split('.').at(-1))
  assert.ok(Number.isInteger(current)&&current>1)
  for(let version=1;version<current;version++){
    const first:Project=file('canvas-controls/rev-'+version+'/project')
    const saved={...first,id:'starter.canvas-controls.'+id}
    const prior=transition(shelf({...library,projects:[saved]}),{type:'resume',project:saved})
    assert.deepEqual(prior.project,saved)
    assert.equal(findItem(prior.shelf.catalog,saved.view.selection!)?.id,'question')
    assert.notEqual(saved.view.selection!.revision,app.revision)
  }
  assert.deepEqual(models.map(m=>m.id).sort(),[application,...Object.values(roles)].sort())
  const inputs=app.links.filter(l=>l.from==='inspect'&&l.kind==='input')
  assert.deepEqual(Object.fromEntries(inputs.map(l=>[l.input,l.to.model])),roles)
  assert.deepEqual(gaps(project,models,{...pin(app),item:'inspect'}),[])
  assert.equal(findItem(models,{...pin(app),item:'open'})?.basis,'unknown')
  for(const m of models){
    assert.equal(m.revision,revision)
    assert.equal(m.owner,owner)
    for(const edge of m.links)assert.ok(findItem(models,edge.to))
    for(const item of m.items)for(const record of item.evidence){
      const source=readFileSync(new URL('../../../'+record.source,import.meta.url),'utf8')
      assert.ok(source.length>0)
      if(!record.source.endsWith('.lean'))continue
      const name=record.source.split('/').at(-1)!.split('.')[0] as keyof typeof controls.inputs
      assert.ok(record.detail.endsWith(controls.inputs[name]))
      for(const declaration of record.title.split(' · ').slice(1)){
        assert.ok(source.includes(' '+declaration.split('.').at(-1)+' '),declaration)
      }
    }
  }
})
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
  assert.deepEqual(begin('stdo').project!.view.selection,{model:'stdo-method',revision:'2',item:'work-authority'})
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
    assert.deepEqual(transition(state,{type:'privateCopy'}).commands,[{kind:'download',name:'private-project.json',data:project}])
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

for(const [key,folder] of [['chain','build-chain'],['stdo','stdo'],['sidecar-calculus','sidecar-calculus']]){
  test(key+' opens 3.3.5, and an existing copy retains every original reference and source',()=>{
    const next=begin(key)
    const current=next.project!
    assert.ok(current.members.every(m=>m.revision==='2'))
    const sources=next.shelf.catalog.filter(m=>current.members.some(p=>p.model===m.id))
    assert.match(JSON.stringify(sources),/stdo:\/\/releases\/v3\.3\.5\//)
    assert.doesNotMatch(JSON.stringify(sources),/stdo:\/\/releases\/v3\.3\.3\//)
    const original={...file(folder+'/rev-1/project'),id:current.id}
    const models:Model[]=file(folder+'/rev-1/models')
    const stored={...library,projects:[original]}
    const old=transition(shelf(stored),{type:'resume',project:original})
    assert.deepEqual(old.project,original)
    assert.ok(!dirty(old))
    for(const view of [...original.trail,original.view]){
      if(view.selection)assert.ok(findItem(old.shelf.catalog,view.selection))
    }
    assert.deepEqual(transition(old,{type:'export',models:true}).commands,
      [{kind:'download',name:'models.json',data:models}])
    assert.ok(!old.commands.some(c=>c.kind==='save'))
    assert.deepEqual(begin(key,stored,id.slice(0,-1)+'2').project?.members,current.members)
    const altered=structuredClone(original)
    altered.members[0].stamp='0000000000000000'
    const problem=transition(shelf(),{type:'resume',project:altered})
    assert.ok(!problem.shelf.catalog.some(m=>m.id===models[0].id&&m.revision==='1'))
    if(key!=='stdo'){
      const other=transition(shelf(),{type:'resume',project:{...original,id:'unrelated'}})
      assert.deepEqual(other.shelf.catalog,examples)
      assert.deepEqual(problem.shelf.catalog,examples)
    }
    const occupied={...models[0],owner:'Local publication'}
    const conflict=transition(shelf({...library,catalog:[...examples,occupied]}),{type:'resume',project:original})
    assert.ok(conflict.shelf.issues.some(issue=>issue.includes('conflict')))
    assert.ok(conflict.shelf.catalog.includes(occupied))
  })
}

test('A hand-built project with only one retired library revision needs no starter identity',()=>{
  const [method]=file('stdo/rev-1/models')
  const project=file('stdo/rev-1/project')
  project.id='my-notes'
  project.members=project.members.slice(0,1)
  const old=transition(shelf(),{type:'resume',project})
  assert.deepEqual(old.shelf.catalog,[...examples,method])
  assert.deepEqual(transition(old,{type:'export',models:true}).commands,
    [{kind:'download',name:'models.json',data:[method]}])
})
