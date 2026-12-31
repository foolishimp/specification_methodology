// Counterexamples for T-051. Keep an observation separate from the
// invocation that reproduced it and the two places that display it.
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {assembled} from '../../studies/project-play/stage.mjs'
import {inputs,sha} from './project.mjs'

const payload=inputs()
const link=JSON.parse(payload.relation),receipt=JSON.parse(payload.receipt)
const citation={owner:link.publisher,source:link.grounds.digest,index:link.grounds.index}
const placements=['left','right'].map(id=>({id,subject:citation}))
assert.equal(new Set(placements.map(p=>p.id)).size,2)
assert.deepEqual(placements[0].subject,placements[1].subject)

const runs=await assembled([],async dir=>{
  const {runTrade,simulations}=await import(join(dir,'session.mjs'))
  const ids=[]
  for(let i=0;i<2;i++){
    const study=runTrade('record',1352)
    assert.ok(study.select('a','P.in'))
    const reading=study.pane('a').answer
    assert.deepEqual(reading.question,receipt.question)
    assert.equal(sha(JSON.stringify(reading)),receipt.projection)
    ids.push({projection:receipt.projection,trial:reading.question.trial,
      invocation:{namespace:'local comparison batch',ordinal:simulations()}})
  }
  assert.equal(simulations(),2)
  return ids
})
assert.notDeepEqual(runs[0].invocation,runs[1].invocation)
assert.equal(runs[0].projection,runs[1].projection)
function only(entries,predicate){
  const selected=entries.filter(predicate)
  return selected.length===1?selected[0]:null
}
assert.equal(only(runs,r=>r.trial===link.question.trial&&r.projection===receipt.projection),null)
assert.equal(only(runs,r=>r.invocation.ordinal===2),runs[1])
console.log('One local citation, two placements, two comparison invocations, equal projections. Historic invocation unresolved.')

// The shipment and reading precede this app. The investigating project can
// refer to the reading. It can never mint the meter owner's occurrence.
const meter={owner:'meter operator',context:'dock',revision:'record-3',localId:'sample-71'}
const weighing={ref:meter,kind:'measurement',quantity:1250,unit:'kg',at:10}
const shipment={owner:'freight desk',revision:'load-2',id:'sample-71',recorded:12,reading:meter}
const same=(a,b)=>['owner','context','revision','localId'].every(k=>a[k]===b[k])
function bind(load,candidates){
  const x=only(candidates,c=>same(c.ref,load.reading))
  const shape=(row,names)=>Object.keys(row).sort().join(',')===names
  return x&&x.kind==='measurement'&&shape(x,'at,kind,quantity,ref,unit')&&
    shape(x.ref,'context,localId,owner,revision')&&Number.isSafeInteger(x.quantity)&&
    x.unit==='kg'&&Number.isSafeInteger(x.at)&&x.at<=load.recorded?x:null
}
assert.deepEqual(bind(shipment,[weighing]),weighing)
assert.equal(bind(shipment,[weighing,weighing]),null)
for(const changed of [{run:'guessed'},{trial:'guessed'},{invocation:'guessed'},
    {ref:{...meter,trial:'guessed'}},{kind:'simulation'},{at:20},
    {ref:{...meter,owner:shipment.owner}},{ref:{...meter,revision:'record-4'}}])
  assert.equal(bind(shipment,[{...weighing,...changed}]),null)
console.log('Meter reading before the app needs an owner reference and no run. Synthetic shipment controls passed.')
