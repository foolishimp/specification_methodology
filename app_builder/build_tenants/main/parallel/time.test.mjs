import {test} from 'node:test'
import assert from 'node:assert/strict'
import {decide,localMinute,cutoffMinute} from '../code/simulation/time.ts'

const day='2026-03-06'
const zone='America/New_York'
const cutoff=cutoffMinute(day,zone,'2026-03-06T17:00-05:00')
const rule={cutoff,policy:'wait',needs:['pnl','risk'],role:'controller',
  mappings:{price:'receipt',exposure:'receipt'}}
const facts=[
  {id:'pnl',clock:'price',effective:1309,occurred:1309,recorded:1310,visible:{controller:1311}},
  {id:'risk',clock:'exposure',effective:1320,occurred:1321,recorded:1328,visible:{controller:1352}}
]
test('same instant on different calendar days, including seasonal offset changes',()=>{
  assert.equal(cutoff,1320)
  assert.equal(localMinute(day,cutoff,zone),'2026-03-06T17:00')
  assert.equal(localMinute(day,cutoff,'Australia/Sydney'),'2026-03-07T09:00')
  assert.equal(localMinute(day,cutoff+32,'Australia/Sydney'),'2026-03-07T09:32')
  assert.equal(cutoffMinute('2026-07-01',zone,'2026-07-01T17:00-04:00'),1260)
  assert.throws(()=>cutoffMinute(day,zone,'2026-03-06T17:00-04:00'))
  assert.throws(()=>cutoffMinute(day,zone,'2026-03-06T17:00'))
})
test('the information available at close cannot change retroactively',()=>{
  const hard={...rule,policy:'cutoff'}
  const noRisk={state:'excluded',at:cutoff,missing:['risk'],causes:['pnl']}
  assert.deepEqual(decide(hard,facts,cutoff),noRisk)
  assert.deepEqual(decide(hard,facts,1352),noRisk)
  assert.equal(decide(rule,facts,1328).state,'waiting')
  assert.deepEqual(decide(rule,facts,1352),{state:'ready',at:1352,missing:[],causes:['pnl','risk']})
  assert.equal(decide({...rule,needs:['pnl']},facts,1352).at,cutoff)
  assert.equal(decide({...rule,role:'observer'},facts,1352).state,'unresolved')
  assert.equal(decide({...rule,mappings:{price:'receipt'}},facts,1352).state,'unresolved')
  const exact={...facts[1],occurred:1320,recorded:1320,visible:{controller:1320}}
  assert.equal(decide(hard,[facts[0],exact],1352).state,'ready')
  for(const at of [null,undefined,Infinity,NaN]){
    assert.equal(decide(rule,[facts[0],{...facts[1],visible:{controller:at}}],1352).state,'unresolved')
  }
  assert.throws(()=>decide(rule,[...facts,facts[1]],1352))
  assert.throws(()=>decide(rule,[facts[0],{...facts[1],recorded:1353}],1352))
})
