// Project the host's separately checked trust facts into the smaller Lean model.
// Compare a single cited answer, unknowns, each coordinate and all
// combinations of the four guards. Never infer a grant from an exchange.
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {inputs,sha} from './project.mjs'
import {makeOwner} from './reader.mjs'
import pins from './fixtures/pins.json' with {type:'json'}
import anchors from './fixtures/anchors.json' with {type:'json'}
const [consumer,scratch]=process.argv.slice(2)
const files=inputs()
const link=JSON.parse(files.relation),run=JSON.parse(files.receipt)
const selection={owner:link.publisher,...link.selection}
const {owner,reading,question,event}=link
const pos={selection,target:{owner,reading,question,event},
  evidence:{owner:run.owner,reading:run.reading,question:run.question,event:run.rows[0].id},
  producers:run.rows[0].producers,granted:true,sameEpoch:true,intact:true,complete:true}
const requests=[],expected=[]
function add(q,answer){requests.push(q);expected.push(answer)}
add(pos,[])
// The replay contains a genuine start row. It cannot support this finding.
add({...pos,target:{...pos.target,event:'start'},evidence:{...pos.evidence,event:'start'},producers:run.rows[1].producers},null)
add({...pos,producers:['R@3']},null)
for(const path of ['selection.owner','selection.model','selection.revision','selection.item',
    'evidence.owner','evidence.reading','evidence.event',...Object.keys(question).map(k=>'evidence.question.'+k)]){
  const q=structuredClone(pos)
  const keys=path.split('.'),k=keys.pop(),x=keys.reduce((p,key)=>p[key],q)
  x[k]=typeof x[k]==='number'?x[k]+1:x[k]+'-substitute'
  add(q,null)
}
for(let i=0;i<16;i++){
  const bits=[1,2,4,8].map(n=>!!(i&n))
  const [granted,sameEpoch,intact,complete]=bits
  add({...pos,granted,sameEpoch,intact,complete},i===15?[]:null)
}
// Separate comparison with the actual private reader. Derive the inputs from
// the archive request, exposure, owner actions and received bytes. Compare the
// resulting answer against the completed read, including no answer on denial.
const sample=JSON.parse(files.readings)[link.grounds.index]
const model=JSON.parse(files.models).find(m=>m.id===link.selection.model)
const statuses=[]
for(const mode of ['allow','missing','changed','case','request','duplicate','deny','withdraw','regrant','cancel','leave']){
  const offered={...files}
  if(mode==='missing')offered.relation=null
  if(mode==='changed')offered.receipt+=' '
  if(['case','request','duplicate'].includes(mode)){
    const field=mode==='request'?'readings':'cases'
    const entries=JSON.parse(offered[field])
    if(mode==='duplicate')entries.push({...entries[0],expected:['R@3']})
    else entries[0].changed=true
    offered[field]=JSON.stringify(entries)
  }
  const owner=makeOwner(offered),client=owner.connect('first')
  const granted=mode!=='deny'
  owner.grant('first',granted)
  const addr=client.move(client.initial,'inspect')
  const pending=client.read(addr)
  let version=0
  if(mode==='withdraw'||mode==='regrant'){owner.grant('first',false);version++}
  if(mode==='regrant'){owner.grant('first',true);version++}
  if(mode==='cancel'){client.cancel();version++}
  if(mode==='leave'){client.move(addr,'back');version++}
  const reply=await pending
  statuses.push(reply.status)
  const obs=JSON.parse(offered.receipt)
  const current=JSON.parse(sample.place.snapshot)
  const archive=JSON.parse(offered.cases),requests=JSON.parse(offered.readings)
  const archived=sha(JSON.stringify(archive[0]))===anchors.cases&&
    sha(JSON.stringify(requests[0]))===anchors.readings&&
    archive.filter(x=>x.id==='P.in'&&x.role==='record'&&x.at===1352).length===1
  const actual={
    selection:{...client.share().views[0].selection,owner:model.owner},
    target:{owner:link.owner,reading:link.reading,question:current.question,event:current.selection},
    evidence:{owner:obs.owner,reading:obs.reading,question:obs.question,event:obs.rows[0].id},
    producers:sample.rows.filter(r=>r.event===current.selection&&r.kind==='producer').map(r=>r.producer),
    granted,sameEpoch:version===0,
    intact:archived&&!!offered.relation&&sha(offered.relation)===pins.relation&&sha(offered.receipt)===pins.receipt,
    complete:obs.confirmed.complete&&obs.confirmed.through===current.question.position}
  add(actual,reply.value?.producers??null)
}
assert.deepEqual(statuses,['supported','unresolved','conflict','conflict','conflict','conflict',
  'withheld','obsolete','obsolete','obsolete','obsolete'])
console.log('Reader outcomes projected in order:',statuses.join(', '))
const data=join(scratch,'observer-queries.json')
writeFileSync(data,JSON.stringify(requests))
const lean=fileURLToPath(new URL('./Observe.lean',import.meta.url))
const result=execFileSync('lake',['env','lean','-DwarningAsError=true','--run',lean,data],{cwd:consumer})
assert.deepEqual(JSON.parse(result),expected)
console.log(requests.length+' Lean answers matched the host projections and negative controls')
