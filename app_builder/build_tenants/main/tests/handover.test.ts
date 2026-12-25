import {test} from 'node:test'
import assert from 'node:assert/strict'
import {baseline} from '../code/contracts.ts'
import {evaluate} from '../code/trade.ts'
import {example,execute,normal,reconcile,type Choice,type Plan} from '../code/simulation/handover/model.ts'
import {compare,openRun,save,start,update,view} from '../code/simulation/handover/player.ts'

const toQueue:Choice[]=['step','step','step']
const toReview:Choice[]=[...toQueue,'step']
const complete:Choice[]=[...toReview,'approve','step']
const trial=(plan:Partial<Plan>,choices:Choice[])=>execute({...normal,...plan},choices)

test('T-026 · G7 keeps the original cutoff, amount and date. A lost worker stops before the review',()=>{
  for(const workers of [3,4] as const){
    const calculation=evaluate({...baseline,degraded:workers===3})
    assert.equal(example.cutoff,baseline.cutoff)
    assert.equal(example.amount,calculation.amount)
    assert.equal(example.due,calculation.due)
    assert.equal(example.fixing,calculation.selected)
    const ready=trial({workers},[])
    assert.equal(ready.report.next,'Calculation')
    const active=trial({workers},['step'])
    assert.equal(active.report.running,'Calculation')
    assert.equal(active.holder,'Calculation')
    const measured=trial({workers},['step','step'])
    assert.equal(measured.ms,calculation.time)
    assert.equal(measured.memory,calculation.memory)
    assert.equal(measured.status,workers===3?'deadline':'prepared')
  }
  assert.throws(()=>trial({workers:3},toQueue))
  assert.throws(()=>trial({workers:0},[]))
  assert.throws(()=>trial({clock:'wall'},[]))
  assert.throws(()=>trial({},Array(20).fill('step')))
})

test('T-026 · derive the two dependencies at handover. Releasing the lock enables a fresh review',()=>{
  const held=trial({retain:true},toQueue)
  assert.equal(held.status,'cycle')
  assert.deepEqual(held.report.cycles,[[{from:'Calculation',to:'Review',kind:'reply',key:'Review'},
    {from:'Review',to:'Calculation',kind:'resource',key:'G7'}]])
  assert.deepEqual(held.choices,[])
  assert.throws(()=>trial({retain:true},complete))
  const free=trial({},toQueue)
  assert.equal(free.holder,null)
  assert.equal(free.report.next,'Review')
  assert.equal(free.report.cycles.length,0)
  const review=trial({},toReview)
  assert.equal(review.status,'decision')
  assert.equal(review.holder,'Review')
  assert.deepEqual(review.choices,['approve','refuse'])
  assert.throws(()=>trial({},[...toReview,'step']))
  for(const choice of ['approve','refuse'] as const){
    const outcome=trial({},[...toReview,choice,'step'])
    assert.equal(outcome.status,'completed')
    assert.equal(outcome.outcome,choice)
    assert.equal(outcome.holder,null)
    assert.deepEqual(outcome.choices,[])
  }
})

test('T-026 · waiting for a person times out without consent. A held resource alone proves no cycle',()=>{
  for(const retain of [true,false]){
    for(let n=0;n<=3;n++){
      const r=trial({retain,available:false},[...toQueue,...Array(n).fill('step')])
      assert.equal(r.elapsed,n)
      assert.equal(r.status,n<3?'waiting':'timeout')
      assert.deepEqual(r.report.cycles,[])
      assert.equal(r.outcome,null)
    }
    assert.throws(()=>trial({retain,available:false},[...toQueue,'approve']))
  }
})

test('T-026 · an interruption never retries the decision. Only exact observable evidence resolves it',()=>{
  for(const record of ['matching','restricted','wrong'] as const){
    for(const choice of ['approve','refuse'] as const){
      const plan={lost:true,record}
      const before:Choice[]=[...toReview,choice,'step']
      const missing=trial(plan,before)
      assert.equal(missing.status,'interrupted')
      assert.equal(missing.outcome,null)
      assert.deepEqual(missing.choices,['reconcile'])
      assert.throws(()=>trial(plan,[...before,choice]))
      const after=trial(plan,[...before,'reconcile'])
      assert.equal(after.status,record==='matching'?'recovered':'escalate')
      assert.equal(after.outcome,record==='matching'?choice:null)
      assert.equal(after.events.filter(e=>e.choice===choice).length,1)
      assert.throws(()=>trial(plan,[...before,'reconcile','reconcile']))
    }
  }
})

function play(choices:Choice[],state=start()){
  for(const choice of choices)state=update(state,{type:'act',choice})
  return state
}

test('T-026 · a fork preserves its verified prefix, drops the simulated decision and returns to the original',()=>{
  const original=play(complete)
  const file=save(original)
  for(const [alternative,at,first] of [[{workers:3},1,2],[{retain:true},2,3],[{lost:true},4,6]] as const){
    const pending=update(original,{type:'fork',plan:{...normal,...alternative}})
    assert.equal(pending.cursor,at)
    assert.equal(view(pending).outcome,null)
    assert.equal(view(pending).events.filter(e=>e.choice==='approve').length,0)
    const result=play(complete.slice(at,first),pending)
    assert.equal(compare(result)?.first,first)
    assert.equal(save(update(result,{type:'discard'})),file)
    assert.equal(save(original),file)
    const rewound=update(result,{type:'seek',at:0})
    assert.equal(compare(rewound),null)
    assert.equal(view(rewound).events.length,0)
    const moving=update(rewound,{type:'play'})
    const reopened=openRun(save(moving))
    assert.equal(reopened.playing,false)
    assert.equal(save(reopened),save(rewound))
    assert.deepEqual(update(reopened,{type:'tick',generation:moving.generation}),reopened)
  }
})

test('T-026 · opening a file verifies the exact case, rules, choices, fork, cursor and events',()=>{
  const original=play(complete)
  const pending=update(original,{type:'fork',plan:{...normal,lost:true}})
  const result=play(['refuse','step','reconcile'],pending)
  const file=save(result)
  assert.equal(view(openRun(file)).outcome,'refuse')
  assert.equal(compare(result)?.first,5)
  for(const mutate of [
    x=>x.example.revision='B',x=>x.rules='invented',x=>x.original[2].tick=9,
    x=>x.original[3].actor='External',x=>x.branch.events[1].cause=99,
    x=>x.branch.at=5,x=>x.branch.plan.lost=false,x=>x.branch.events.push(x.branch.events.at(-1)),
    x=>x.branch.events[4].choice='approve',x=>x.track='other',x=>x.cursor=9,x=>x.submit=true
  ]){
    const data=JSON.parse(file)
    mutate(data)
    assert.throws(()=>openRun(JSON.stringify(data)),String(mutate))
  }
})

test('T-026 · recovery evidence binds the precise case, revision, reviewer and outcome',()=>{
  const record={id:example.id,revision:example.revision,reviewer:example.reviewer,answer:'refuse'}
  assert.equal(reconcile(record).answer,'refuse')
  for(const other of [{id:'G8'},{revision:'B'},{reviewer:'Preparer'},{answer:'maybe'},{action:'send'}])
    assert.equal(reconcile({...record,...other}).answer,null)
  assert.equal(reconcile(null).answer,null)
})

test('T-026 · the scheduler, handover engine and its standalone player are independent of legacy trade and sibling scenarios',async()=>{
  const {build}=await import('esbuild')
  for(const subject of ['schedule.ts','handover/model.ts','handover/player.ts']){
    const {metafile}=await build({entryPoints:['code/simulation/'+subject],bundle:true,write:false,metafile:true,
      platform:'browser',packages:'external',logLevel:'silent'})
    for(const path of Object.keys(metafile.inputs)){
      assert.ok(/^code\/simulation\/(schedule\.ts|handover\/)/.test(path),subject+' depends on '+path)
      if(subject==='schedule.ts')assert.equal(path,'code/simulation/schedule.ts')
    }
  }
})

test('T-026 · enumerate the 48 plans and both possible responses. Restart after every branch event',()=>{
  const original=play(complete),file=save(original)
  const cases:Record<string,number>={}
  for(const workers of [3,4] as const)
  for(const available of [true,false])
  for(const retain of [true,false])
  for(const lost of [true,false])
  for(const record of ['matching','wrong','restricted'] as const)
  for(const reply of ['approve','refuse'] as const){
    const plan={workers,available,retain,lost,record}
    let session=update(original,{type:'fork',plan})
    let n=0
    while(view(session).choices.length){
      assert.ok(n++<7)
      const choices=view(session).choices
      const choice=choices.includes(reply)?reply:choices[0]
      session=update(session,{type:'act',choice})
      assert.deepEqual(view(openRun(save(session))),view(session))
    }
    const observed=view(session)
    const expected=workers===3?'deadline':!available?'timeout':retain?'cycle':
      !lost?'completed':record==='matching'?'recovered':'escalate'
    assert.equal(observed.status,expected)
    assert.equal(observed.outcome,expected==='completed'||expected==='recovered'?reply:null)
    const first=workers===3?2:!available||retain?3:reply==='refuse'?5:lost?6:null
    assert.equal(compare(session)?.first,first)
    assert.equal(save(update(session,{type:'discard'})),file)
    cases[observed.status]=(cases[observed.status]??0)+1
  }
  assert.deepEqual(cases,{deadline:48,timeout:24,cycle:12,completed:6,recovered:2,escalate:4})
})
