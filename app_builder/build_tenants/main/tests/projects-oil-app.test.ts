// T-011 · The application stands alone without a scenario catalogue.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {Model,findItem,key,linkKey,type Ref} from '../code/projects/model.ts'
import {begin,choices,current,readVisits,step} from '../code/projects/play/route.ts'
import {Project,connections,gaps,search} from '../code/projects/state.ts'

const read=(name:string)=>JSON.parse(readFileSync(new URL('../../../examples/oil-app/'+name+'.json',import.meta.url),'utf8'))
const models=Model.array().parse(read('models'))
const project=Project.parse(read('project'))
const ref=(area:string,item:string):Ref=>({model:'oil-'+area,revision:'1',item})
const route=[
  ref('production','stock'),ref('production','dispatch'),ref('delivery','acceptance'),
  ref('regulation','monitor'),ref('delivery','deadline'),ref('deals','sale'),ref('deals','hedge'),
  ref('valuation','exposure'),ref('results','contribution'),ref('accounts','batch'),ref('process','application')
]

test('An application revision names its peers and contracts without transaction data',()=>{
  assert.equal(project.id,'oil-app')
  assert.equal(project.name,'Oil and power')
  const members=project.members.map(m=>m.model).sort()
  assert.deepEqual(members,[...new Set(route.map(r=>r.model))].sort())
  assert.deepEqual(models.map(m=>m.id).sort(),members)
  const home=project.view.selection!
  assert.deepEqual(home,route.at(-1))
  const peers=connections(project,models,home).map(edge=>edge.ref.model).sort()
  assert.deepEqual(peers,members.filter(id=>id!==home.model))
  for(const model of models){
    assert.equal(model.revision,'1')
    const {format,revision,links,...body}=model
    assert.equal(format,'multiverse.model/1')
    // Ignore structural format and revision identifiers. Inspect every authored label and note.
    assert.doesNotMatch(JSON.stringify([body,...links.map(l=>[l.from,l.input,l.label,l.to.model,l.to.item])]),
      /\d|\$|North Quay|Tidewater|oil-power|Bay Swap/i)
    for(const link of links)assert.ok(findItem(models,link.to))
    for(const item of model.items){
      assert.ok(['assumed','derived'].includes(item.basis))
      assert.ok(item.evidence.length)
      assert.deepEqual(gaps(project,models,ref(model.id.slice(4),item.id)),[])
    }
  }
})

test('Play traces real handoffs and can follow exposure directly from sale terms',()=>{
  assert.deepEqual(readVisits(project,models).map(v=>v.view.selection),route)
  for(const [i,view] of project.trail.entries()){
    const edge=connections(project,models,route[i]).find(e=>key(e.ref)===key(route[i+1]))!
    assert.equal(view.focus,'edge-'+key(edge.ref)+'-'+edge.direction+'-'+linkKey(edge.link))
    const replay=step(begin(project),{type:'seek',index:i},models)
    assert.deepEqual(choices(replay,models).filter(c=>c.recorded).map(c=>c.title),[findItem(models,route[i+1])!.title])
  }
  const start=step(begin(project),{type:'seek',index:5},models)
  const alternate=choices(start,models).find(c=>c.title==='Open exposure')!
  assert.equal(alternate.recorded,false)
  const branch=step(start,{type:'choose',key:alternate.key},models)
  assert.deepEqual(current(branch).view.selection,route[7])
  assert.deepEqual(project.view.selection,route.at(-1))
})

test('A missing valuation rule blocks dependent explanations and leaves custody readable',()=>{
  const source=ref('valuation','value')
  const claim=ref('results','contribution')
  const binding=connections(project,models,claim).find(e=>e.link.input==='valuation')!
  assert.deepEqual(binding.ref,source)
  const missing=models.filter(m=>m.id!==source.model)
  const visits=readVisits(project,missing)
  assert.match(visits[8].problem!,/oil-valuation/)
  assert.equal(visits[8].item,undefined)
  assert.equal(search(project,missing,findItem(models,claim)!.summary).length,0)
  for(const index of [0,2,10])assert.ok(visits[index].item)
})
