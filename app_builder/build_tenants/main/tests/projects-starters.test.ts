// T-002 · A starter is a visit, not an import.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {examples} from '../code/projects/examples.ts'
import {initial, transition, dirty, type Host} from '../code/projects/host.ts'
import {findItem, key, pin, type Model} from '../code/projects/model.ts'
import {createProject, type Project} from '../code/projects/state.ts'
import type {Shelf} from '../code/projects/storage.ts'

const file=(path:string)=>JSON.parse(readFileSync(new URL('../../../examples/'+path+'.json',import.meta.url),'utf8'))
const library:Shelf={catalog:examples,projects:[],issues:[]}
const id='00000000-0000-4000-8000-000000000001'
const shelf=(contents=library)=>transition(initial,{type:'loaded',shelf:contents})
const begin=(starter:string,contents=library,uuid=id)=>{
  const request=transition(shelf(contents),{type:'start',starter})
  assert.deepEqual(request.commands,[{kind:'starter',starter}])
  return transition(request,{type:'started',starter,id:uuid,shelf:contents})
}
const startData=[
  ['chain','build-chain','Can replay change a saved project?'],
  ['stdo','','Authority to start'],
  ['recovery','project-recovery','Missing evidence'],
  ['roadmap','roadmap','Try direct Back'],
  ['workstreams','workstreams','B · Canvas & skins']
]
for(const [starter,path,selection] of startData){
  test(starter+' opens the pinned investigation without a write and resumes only its own sources',()=>{
    const state=begin(starter)
    assert.deepEqual(begin(starter),state)
    assert.deepEqual(state.commands,[{kind:'focus',place:'location',scrollY:0}])
    assert.ok(dirty(state))
    const project=state.project!
    assert.equal(state.confirmed,null)
    assert.equal(findItem(state.shelf.catalog,project.view.selection!)?.title,selection)
    const models=path?file(path+'/models'):examples
    if(path){
      const source=file(path+'/project')
      assert.notEqual(project.id,source.id)
      assert.deepEqual(project,{...source,id:project.id})
    }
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
