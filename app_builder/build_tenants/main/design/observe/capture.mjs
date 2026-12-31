// Two supply paths in this local comparison. Only this maintainer tool runs the
// sealed G7 simulator. The reader imports neither the simulator nor this module.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {assembled} from '../../studies/project-play/stage.mjs'
import {Model, stamp} from '../../code/projects/model.ts'
import {Portable} from '../../code/projects/views.ts'

const root=new URL('../../../../',import.meta.url)
const file=name=>new URL(name,root)
const sha=data=>createHash('sha256').update(data).digest('hex')
const digest=name=>sha(readFileSync(file(name)))
const read=name=>JSON.parse(readFileSync(file(name)))
const base='specification/proposals/formal-induction/'
const report=base+'evidence/cases.json'
const models=base+'project/models.json'
const publication='.ai-workspace/work/T-051/results/shared.json'
const bytes=value=>JSON.stringify(value,null,2)+'\n'
const store=(name,value)=>{
  const url=new URL('./fixtures/'+name+'.json',import.meta.url)
  if(process.argv[2]==='--create')writeFileSync(url,bytes(value),{flag:'wx'})
  else assert.equal(readFileSync(url,'utf8'),bytes(value),name+' changed')
  return sha(bytes(value))
}

// Publisher proposes a *specific witness* for the finding, not the only case
// in the evidence file. The shared selection by itself never supplies this.
function propose(){
  const portable=Portable.parse(read(publication))
  const [{selection}]=portable.views
  const model=Model.parse(read(models).find(m=>m.id===selection.model))
  assert.equal(model.revision,selection.revision)
  assert.equal(portable.members.find(m=>m.model===model.id).stamp,stamp(model))
  const item=model.items.find(i=>i.id===selection.item)
  assert.equal(item.evidence[0].source,report)
  const cases=read(report),requests=read(base+'evidence/requests.json')
  const matches=cases.flatMap((x,i)=>x.role==='record'&&x.at===1352&&x.id==='P.in'?[i]:[])
  assert.equal(matches.length,1)
  const i=matches[0],row=cases[i],request=requests[i]
  assert.deepEqual([row.previous,row.priorBack,row.expected,row.returned],['R@3','start',[],'P.in'])
  assert.equal(request.place.selected,row.id)
  assert.deepEqual(request.current.scope,request.disclosed)
  const question=JSON.parse(request.place.snapshot).question
  assert.deepEqual([question.role,question.position],[row.role,row.at])
  return {format:'multiverse.witness/1',revision:'receipt-return.1',
    publisher:model.owner,selection,stamp:stamp(model),modelsDigest:digest(models),
    grounds:{source:report,digest:digest(report),index:i,
      readings:digest(base+'evidence/requests.json'),publicView:digest(publication)},
    owner:'G7 local replay',reading:'simulation',question,event:row.id,
    claim:'No producer is disclosed for the selected receipt.'}
}

// Independent of the proposed link. Capture inputs from the original application,
// including a positive control where the very same run does disclose a producer.
async function receive(){
  return assembled([],async dir=>{
    const {runTrade,simulations}=await import(join(dir,'session.mjs'))
    const {makeWorld,createStudy}=await import(join(dir,'../one-world-play/model.mjs'))
    const old=createStudy({world:makeWorld()})
    old.predict('Skip');old.setRole('a','record');old.seek('a',1352)
    old.act({type:'select',pane:'a',selection:'P.in',focus:'a-producer'})
    const original=old.pane().answer
    assert.ok(old.producer('a'));assert.equal(old.pane().place.selection,'R@3')
    old.act({type:'back',pane:'a'});assert.equal(old.pane().place.selection,'start')
    const current=runTrade('record',1352)
    const rows=[]
    for(const id of ['P.in','start']){
      assert.ok(current.select('a',id))
      const {answer,freshness}=current.pane('a')
      assert.deepEqual(answer,original)
      assert.equal(freshness,'confirmed')
      const facts=answer.facts.filter(f=>f.id===id)
      assert.equal(facts.length,1)
      const {kind,at,effective,clock,source,subject,branch}=facts[0]
      assert.equal(subject,answer.question.subject)
      assert.equal(branch,answer.question.branch)
      const producers=answer.relations.filter(r=>r.event===id&&r.type==='producer').map(r=>r.from)
      assert.deepEqual(producers,current.menu('a').options.map(o=>o.link.to))
      assert.deepEqual(producers,id==='start'?['R@3']:[])
      rows.push({id,kind,at,effective,clock,source,producers})
    }
    assert.deepEqual(current.commands,[])
    assert.equal(simulations(),1)
    return {format:'multiverse.replay/1',revision:'g7-replay.1',owner:'G7 local replay',
      reading:'simulation',question:original.question,confirmed:original.confirmed,
      projection:sha(JSON.stringify(original)),rows}
  })
}

const relation=propose()
const receipt=await receive()
assert.deepEqual(receipt.question,relation.question)
const {index,source}=relation.grounds
const witness=read(source)[index],reference=read(base+'evidence/requests.json')[index]
assert.deepEqual(JSON.parse(reference.place.snapshot).question,receipt.question)
assert.equal(reference.offeredEvent,relation.event)
for(const row of receipt.rows){
  const recorded=reference.rows.filter(r=>r.event===row.id&&r.kind==='producer').map(r=>r.producer)
  assert.deepEqual(recorded,row.producers)
}
const anchors=store('anchors',{index,source,cases:sha(JSON.stringify(witness)),
  readings:sha(JSON.stringify(reference))})
const pins={relation:store('witness',relation),receipt:store('receipt',receipt),
  visits:digest('.ai-workspace/work/T-051/results/before.json')}
const inventory=store('pins',pins)
console.log(process.argv[2]==='--create'?'Create fixtures':'Verify fixtures',JSON.stringify({...pins,inventory,anchors}))
console.log('Matched the question, selected event and producer rows of retained request '+index+'. No historical invocation ID or full historical projection.')
console.log('Earlier P.in → R@3 → start reproduced. One fresh comparison run, no navigation commands.')
console.log('Rebuilt local witness and G7 projection match. Retain pins independently of the served inputs.')
