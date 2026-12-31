import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import {fixtures,assess,reader,publish} from './compare.mjs'

const original=fixtures(),ledger=publish(original)
assert.deepEqual(ledger.map(book=>book.spent),[4,4])
assert.deepEqual(ledger[1].events.map(e=>e.tick),[1931,2007,2010,2029])
const view=()=>({trade:structuredClone(original.trade),desk:structuredClone(original.desk),
  maps:[{owner:original.map.owner,revision:original.map.revision,...original.map.contract}]})
const at=(effective,known=effective,branch='main')=>({effective,known,branch})
const early=at(960),notYet=at(966,966,'later-review'),later=at(970,970,'later-review')
const a=assess(original,view(),early),b=assess(original,view(),later)
assert.deepEqual(a.answers,{local:425000,due:'2026-03-10',value:637500,deadline:2010,eligible:true})
assert.deepEqual(b.answers,{local:450000,due:'2026-03-10',value:675000,deadline:2010,eligible:false})
assert.equal(assess(original,view(),notYet).answers.local,425000)
assert.deepEqual(assess(original,view(),at(970)).answers,a.answers)
assert.deepEqual(assess(original,view(),at(960,970,'later-review')).answers,a.answers)
assert.deepEqual(assess(original,view(),at(960,970)).answers,a.answers)
assert.equal(assess(original,view(),at(959)).answers.eligible,null)
assert.equal(assess(original,view(),at(959)).answers.value,637500)
const table=JSON.parse(readFileSync(process.argv[2]))
for(const result of [a,b]){
  const host=table.find(o=>o.cutoff===(result===a?'16:00':'16:10')&&o.fixing==='A'&&o.price==='history'&&o.monday==='covered').host
  assert.equal(host.amount,result.answers.local)
  assert.equal(host.due,'Tue, 10 Mar')
  assert.equal(result.answers.value*2,host.amount*3)
  assert.equal((result.answers.deadline-90)/2,960)
  assert.equal((result.deskCut.known-90)/2,result.cut.known)

}
for(const breakMap of [v=>v.maps=[],v=>v.maps.push({...v.maps[0],offset:91}),
    v=>v.maps[0].fromUnit='USD per barrel',v=>v.maps[0].revision='other',v=>v.maps[0].owner='other']){
  const next=view();breakMap(next)
  const r=assess(original,next,early)
  assert.deepEqual(r.answers,{...a.answers,value:null,deadline:null,eligible:null})
  assert.equal(r.deskCut,null)
}
for(const forge of [v=>v.trade.quotes[1].received=965,v=>v.trade.quotes[0].standing='observed',
    v=>v.trade.quotes[0].per='barrel',v=>v.trade.quotes.push({...v.trade.quotes[0]})]){
  const next=view();forge(next)
  const r=assess(original,next,notYet)
  assert.deepEqual(r.answers,{...a.answers,local:null,value:null,eligible:null})
}
const changed=view()
changed.trade.quotes.pop()
assert.deepEqual(assess(original,changed,later).answers,{...b.answers,local:null,value:null,eligible:null})
const noDate=view()
delete noDate.trade.calendar
assert.deepEqual(assess(original,noDate,early).answers,{...a.answers,due:null,deadline:null,eligible:null})

// The new price is known at trade minute 967. Its valuation is received
// only at desk tick 2029, between trade minutes 969 and 970.
const waiting=assess(original,view(),at(969,969,'later-review'))
assert.equal(waiting.answers.local,450000)
assert.equal(waiting.answers.value,null)
assert.equal(waiting.answers.eligible,null)
assert.equal(waiting.deskCut.known,2028)
for(const forge of [v=>v.desk.valuations[1].received=2027,
    v=>v.desk.valuations[1].cents++,v=>v.desk.valuations[1].standing='observed',
    v=>v.desk.valuations.shift()]){
  const next=view();forge(next)
  const r=assess(original,next,later)
  assert.deepEqual(r.answers,{...b.answers,value:null,eligible:null})
}

// Independently list the leaves. Compare each individual claim under every
// permission subset, including duplicates, and carry the results to Lean.
const D='trade office/delivery-1/G7', C='trade office/delivery-1/calendar-A'
const M='conversion office/pair-4/trade-to-desk',L='valuation office/valuation-6/review-limit'
const S='valuation office/valuation-6/desk-close'
const {scale,offset,numerator,denominator}=original.map.contract
const rate={scale,offset,numerator,denominator}
const queries=[],decisions=[]
for(const result of [a,b]){
  const Q='trade office/delivery-1/'+(result===a?'FX-01':'FX-02')
  const V='valuation office/valuation-6/'+(result===a?'desk-1':'desk-2')
  const requires={local:[D,Q],due:[D,C],value:[D,Q,M,V],deadline:[D,C,M,S],eligible:[D,Q,C,M,L,S,V]}
  const ids=Object.keys(requires)
  for(const id of ids)assert.deepEqual(result.support[id],requires[id].slice().sort())
  for(let mask=0;mask<128;mask++){
    const keys=[D,Q,C,M,L,S,V].filter((_,bit)=>mask&(1<<bit))
    const allowed=ids.filter(id=>requires[id].every(ref=>keys.includes(ref)))
    const expected=Object.fromEntries(allowed.map(id=>[id,result.answers[id]]))
    const client=reader()
    client.bind(result);client.set(keys)
    const states=Object.fromEntries(ids.map(id=>[id,allowed.includes(id)?'supported':'withheld']))
    const actual=await client.read(result,[...ids,'eligible','due'])
    assert.deepEqual(actual,{answers:expected,states})
    for(const id of [...ids,'absent']){
      queries.push({rights:keys,needs:requires[id]??[],cut:result.cut,rate,amount:result.answers.local})
      decisions.push([Object.hasOwn(actual.answers,id),[result.deskCut.known,result.answers.value]])
    }
  }
}
const slow=reader(),other=reader()
slow.bind(a);other.bind(a)
slow.set(a.support.eligible);other.set(a.support.eligible)
for(const change of ['grant','mapping']){
  const gate=Promise.withResolvers()
  const pending=slow.read(a,Object.keys(a.answers),()=>gate.promise)
  if(change==='grant')slow.set([])
  else{
    const missing=view();missing.maps=[]
    slow.bind(assess(original,missing,early))
  }
  gate.resolve()
  assert.deepEqual(await pending,{status:'obsolete'})
  if(change==='grant'){
    assert.deepEqual(await slow.read(a,['eligible','due']),{answers:{},states:{eligible:'withheld',due:'withheld'}})
    slow.set(a.support.eligible)
  }else assert.deepEqual(await slow.read(a,['eligible']),{status:'obsolete'})
  assert.deepEqual(await other.read(a,['eligible']),{answers:{eligible:true},states:{eligible:'supported'}})
}
assert.throws(()=>slow.bind({...a,support:{eligible:[]}}))
assert.throws(()=>a.support.eligible.splice(0))
slow.bind(waiting)
assert.deepEqual(await slow.read(waiting,['value']),{answers:{},states:{value:'unresolved'}})
assert.deepEqual(assess(original,view(),early),a)
assert.deepEqual(fixtures(),original)
assert.deepEqual(publish(original),ledger)
const [consumer,out]=process.argv.slice(3)
const path=join(out,'valuation-queries.json')
writeFileSync(path,JSON.stringify(queries))
const lean=fileURLToPath(new URL('./Valuation.lean',import.meta.url))
const result=JSON.parse(execFileSync('lake',['env','lean','-DwarningAsError=true','--run',lean,path],{cwd:consumer}))
assert.deepEqual(result,decisions)
console.log(JSON.stringify({early:a,waiting,later:b,ledger,permissionSubsets:256,leanChecks:queries.length,
    withdrawn:'obsolete',invalidatedMapping:'obsolete',scope:'Two fixed synthetic ledgers, one logical unit per emitted event.'},null,2))
