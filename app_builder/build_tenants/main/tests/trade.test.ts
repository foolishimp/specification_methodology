// 261220-135643-6e41 • DESIGN.md local experiment • TRADE.md, REQ-MODEL-001/003.
// Independent example values in cents, UTC, ms and MiB. This is a bounded
// simulation. A successful trace conveys no payment or review authority.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {baseline, type Plan} from '../code/contracts.ts'
import {evaluate, firstDifference, money} from '../code/trade.ts'
import {dependsOn, publication} from '../code/catalogue.ts'

const scenario = (patch:Partial<Plan>={}) => evaluate({...baseline,...patch})

test('G7 shares a single confirmed delivery. The cutoff determines which evidence is admissible',()=>{
  const early=scenario(), late=scenario({cutoff:'16:10'})
  assert.deepEqual(early.steps.map(s=>[s.key,s.value,s.status]),[
    ['delivery','1,250 MMBtu','ok'],['fixing','$3.40 / MMBtu','ok'],
    ['calendar','Tue, 10 Mar','ok'],['amount','$4,250.00','ok'],
    ['compute','850 ms · 12 MiB','ok'],['lock','Lock released','ok'],['review','Approved','ok']
  ])
  assert.deepEqual([early.cents,early.amount,late.cents,late.amount],[340,425000,360,450000])
  assert.equal(firstDifference(early.steps,late.steps),1)
  assert.match(early.steps[1].detail,/FX-01.*15:55.*16:00/)
  assert.match(late.steps[1].detail,/FX-02.*16:05.*16:10/)
  assert.deepEqual(late.steps[2],early.steps[2])
  assert.equal(scenario({cutoff:'16:10',fixing:'B'}).amount,450000)
  assert.equal(scenario({cutoff:'16:10',price:'missing'}).amount,450000)
  assert.deepEqual(publication({key:'fixing',rev:'B'}).facts.map(f=>f.id),['FX-02'])
  for(const k of ['delivery','calendar','fixing','amount'] as const) assert.equal(dependsOn('case',k),true)
  assert.equal(dependsOn('calendar','fixing'),false)
})

const invalidPrices:[Partial<Plan>,RegExp][]=[
  [{price:'missing'},/16:05/],[{fixing:'B'},/history/],[{price:'barrel'},/barrel.*MMBtu/],
  [{price:'unbound'},/connect/i],[{price:'cycle'},/amount.*payable.*amount/i]
]
for(const [patch,reason] of invalidPrices) test('Blocked price keeps the independent date '+JSON.stringify(patch),()=>{
  const r=scenario(patch)
  assert.deepEqual([r.amount,r.cents,r.quotation,r.due,r.ready],[null,null,'Unknown','Tue, 10 Mar',false])
  assert.match(r.steps[1].detail,reason)
  assert.equal(r.steps[1].status,'blocked')
  assert.deepEqual(r.steps[2],scenario().steps[2])
  assert.deepEqual([r.last.key,r.last.value,r.last.status],['amount','Unknown','blocked'])
  assert.equal(r.steps.length,4)
})

test('Unknown Monday leaves only the amount. Calendar B changes only the date branch before the join',()=>{
  const gap=scenario({monday:'unknown'}), copy=scenario({calendar:'B'})
  assert.deepEqual([gap.due,gap.amount,gap.ready,gap.last.status],[null,425000,false,'blocked'])
  assert.match(gap.steps[2].detail,/Monday/)
  assert.deepEqual([copy.due,copy.amount,copy.ready],['Mon, 9 Mar',425000,true])
  assert.equal(firstDifference(scenario().steps,copy.steps),2)
})

const plans:[Partial<Plan>,number,number|null,number,RegExp][]=[
  [{workers:1},1,3100,6,/2100 ms/],
  [{workers:4},4,850,12,/^$/],
  [{workers:4,degraded:true},3,1102,10,/102 ms/],
  [{workers:4,memory:10},4,850,12,/2 MiB/],
  [{workers:1,degraded:true},0,null,4,/no available/i]
]
for(const [patch,workers,time,memory,reason] of plans) test('G7 capacity '+JSON.stringify(patch),()=>{
  const r=scenario(patch)
  assert.deepEqual([r.workers,r.time,r.memory],[workers,time,memory])
  assert.match(r.reason,reason)
  assert.deepEqual(r.steps.slice(0,4),scenario().steps.slice(0,4))
  assert.deepEqual([r.last.key,r.last.status],r.reason?['compute','blocked']:['review','ok'])
})

const reviews:[Plan['review'],string,string,RegExp][]=[
  ['available','Approved','ok',/independent/i],['away','Waiting','waiting',/16:40.*16:30.*10 minutes/],
  ['substitute','Approved','ok',/16:27/],['unverified','Authority unknown','unknown',/escalate/i],
  ['same','Refused','blocked',/same preparer/],['refused','Refused','blocked',/correction/],
  ['deadlock','Circular wait','blocked',/holds.*waiting.*reviewer waits.*lock/i],
  ['lost','Response lost','unknown',/record/],['inaccessible','Response lost','unknown',/record/]
]
for(const [review,value,status,reason] of reviews) test('Manual and service preparation preserve the case and independent review under '+review,()=>{
  const service=scenario({review}),manual=scenario({review,prepare:'human'})
  assert.deepEqual(manual.steps.slice(0,4),service.steps.slice(0,4))
  assert.match(manual.steps[4].detail,/unmeasured/)
  assert.deepEqual(manual.steps.slice(5),service.steps.slice(5))
  assert.deepEqual([service.last.value,service.last.status],[value,status])
  assert.match(service.last.detail,reason)
  assert.equal(money(service.amount),'$4,250.00')
  assert.equal(service.due,'Tue, 10 Mar')
  if(review==='deadlock') assert.equal(service.steps.some(s=>s.key==='review'),false)
})

test('Observing the supplied record extends the trace once. Denied access keeps the conflict visible',()=>{
  for(const review of ['lost','inaccessible'] as const){
    const first=scenario({review}), checked=scenario({review,response:'observed'})
    assert.deepEqual(checked.steps.slice(0,-1),first.steps)
    assert.equal(checked.last.title,'Reconcile decision')
    assert.deepEqual([checked.last.status,checked.last.value],review==='lost'?['ok','Recovered']:['unknown','Unresolved'])
    assert.match(checked.last.detail,review==='lost'?/one decision/i:/ACL-1.*APR-1.*escalate/i)
  }
})
