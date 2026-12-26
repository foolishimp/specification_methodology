import {test} from 'node:test'
import assert from 'node:assert/strict'
import {localMinute} from '../code/simulation/time.ts'
import {examples, invoke, verify, operations} from './v3/check.mjs'
import {fixture, compile, simulate, validate, traverse} from './v3/owner.mjs'
import {ask, read, accept, refresh, diagnose, canonical} from './v3/reader.mjs'

const run = (trial='baseline',rule='hard') => examples().find(x=>x.inputs.trial===trial && x.application.rule===rule)
const fact = (history,id) => history.events.find(e=>e.id===id)
const answer = (history,role,at) => read(ask(history,role,at)).answer

test('v3 inputs carry no predicted receipt, and typed bindings resolve two pins before either start',()=>{
  const {plan,publications,inputs,application}=run()
  assert.doesNotMatch(JSON.stringify(plan),/"(receipt|events|observations|decisionAt|history)"/)
  assert.equal(plan.calls.length,1)
  assert.deepEqual(plan.calls[0].args,{trade:'trade@2',mark:'mark@3'})
  assert.equal(plan.references.length,2)
  assert.equal(new Set(plan.references.map(r=>r.call)).size,1)
  for(const type of ['part','realisation','producer','consumer','owner','rule','input']){
    const edge=publications.flatMap(p=>p.links).find(e=>e.type===type)
    assert.deepEqual(traverse(publications,edge.from,[type],edge.to),[edge.from,edge.to])
    assert.equal(Boolean(edge.role),type==='input')
  }
  const alter=fn=>{
    const bad=structuredClone({publications,inputs,application})
    fn(bad)
    assert.throws(()=>compile(bad))
  }
  alter(x=>x.publications[0].camera='top-down')
  alter(x=>x.publications[0].links[0].viewport='owner')
  alter(x=>x.inputs.pins[0].id='trade@99')
  alter(x=>x.application.unit='ms')
  alter(x=>x.inputs.pins[1].at=1321)
  alter(x=>x.publications[0].links.push({...x.publications[0].links.find(e=>e.role)}))
  const swapped=compile({publications,application,inputs:{...inputs,pins:[...inputs.pins].reverse()}})
  assert.deepEqual(swapped,plan)
  assert.ok(Object.isFrozen(fixture.trials[0]))
})

test('six independent answers under hard and wait, exact wall clocks, admission and consumption',()=>{
  const rows=[
    ['baseline',1328,1352], ['slow',1352,1352], ['immediate',1328,1328],
    ['restore',1328,1352], ['withheld',1328,null], ['early',1296,1320]
  ]
  for(const [trial,desk,receipt] of rows){
    for(const rule of ['hard','wait']){
      const {history}=run(trial,rule)
      assert.equal(fact(history,'desk').at,desk)
      assert.equal(fact(history,'R.in')?.at??null,receipt)
      const first=fact(history,'close')
      const pass=trial==='early'
      assert.equal(first.at,1320)
      assert.equal(first.state,pass?'ready':rule==='hard'?'blocked':'waiting')
      assert.equal(first.inputs.P.available,true)
      assert.equal(first.inputs.R.required,true)
      assert.equal(first.inputs.R.available,pass)
      assert.equal(first.inputs.P.consumed,pass)
      assert.equal(first.inputs.R.admitted,pass)
      assert.equal(first.causes.includes('R.in'),pass)
      if(rule==='hard'){
        assert.ok(first.causes.includes('seal'))
        assert.ok(fact(history,'seal').order<first.order)
        if(pass)assert.ok(fact(history,'R.in').order<fact(history,'seal').order)
      }
      const final=history.events.filter(e=>e.kind==='decision').at(-1)
      assert.equal(final.at,rule==='wait' && receipt ? receipt : 1320)
      assert.equal(final.state==='ready', pass || rule==='wait' && !!receipt)
      assert.equal(!!fact(history,'packet'),final.state==='ready')
      assert.equal(!!fact(history,'consume'),final.state==='ready')
      if(!receipt) assert.ok(!history.events.some(e=>e.kind==='correction'))
      validate(history)
    }
  }
  assert.equal(localMinute('2026-03-06',1352,'Australia/Sydney'),'2026-03-07T09:32')
})

test('an imported prefix proves only its own facts, and no late correction rewrites the close',()=>{
  const {plan,commands,history}=run()
  const prefix={...history,through:1320,events:history.events.filter(e=>e.at<=1320)}
  assert.deepEqual(answer(prefix,'record',1320),answer(history,'record',1320))
  const before={...prefix,events:prefix.events.slice(0,fact(prefix,'seal').order-1),complete:false}
  assert.equal(diagnose(answer(before,'record',1320)).state,'unresolved')
  const amended=simulate({plan,commands:[...commands,{type:'correct',at:1357,source:'risk@4',target:'desk'}]})
  assert.deepEqual(answer(amended,'record',1352),answer(history,'record',1352))
  assert.equal(fact(amended,'correct').target,'desk')
  assert.deepEqual(fact(amended,'close'),fact(history,'close'))
  for(const change of [
    h=>fact(h,'R.in').causes=[],
    h=>fact(h,'R.in').causes=['unknown'],
    h=>fact(h,'R.in').at=1321,
    h=>fact(h,'seal').order=999,
    h=>fact(h,'desk').source='risk@99',
    h=>fact(h,'close').causes.push('R.in')
  ]){
    const bad=structuredClone(history)
    change(bad)
    assert.throws(()=>validate(bad))
  }
})

test('same receipt, different mechanisms, no hidden timing or causal disclosure',()=>{
  const a=run().history,b=run('slow').history
  assert.ok(fact(a,'desk'))
  assert.ok(answer(a,'desk',1328).facts.some(e=>e.id==='desk'))
  assert.ok(!answer(a,'controller',1328).facts.some(e=>e.id==='desk'))
  const seen=h=>answer(h,'controller',1352).facts
  assert.deepEqual(seen(a),seen(b))
  assert.equal(diagnose(answer(b,'controller',1352)).durations,null)
  assert.deepEqual(diagnose(answer(a,'record',1352)).durations,[1,7,24])
  assert.deepEqual(diagnose(answer(b,'record',1352)).durations,[25,7,0])
  assert.deepEqual(seen(a),seen(run('restore').history))
  assert.equal(diagnose(answer(run('withheld','wait').history,'controller',1352)).state,'waiting')
})

test('lost notice and failed refresh stay unknown until an authorised current reply',()=>{
  const {history}=run()
  const one=ask(history,'controller',1320)
  const confirmed=accept(one,read(one))
  const next=ask(history,'controller',1352)
  for(const fault of ['lost','failed']){
    const stale=refresh(confirmed,fault)
    assert.equal(stale.freshness,'unknown')
    assert.equal(stale.answer.confirmed.through,1320)
  }
  const reply=read(next)
  assert.equal(accept(next,reply).freshness,'confirmed')
  assert.throws(()=>accept(next,read(one)))
  for(const alter of [
    x=>x.request.id+='-other', x=>x.grant.active=false, x=>x.grant.id+='-new',
    x=>x.question.trial='slow',x=>x.question.branch='other',x=>x.question.known++
  ]){
    const changed=structuredClone(next)
    alter(changed)
    assert.throws(()=>accept(changed,reply))
  }
  const before=canonical(history)
  for(const count of [0,1,3]){
    for(let i=0;i<count;i++){
      const reader=structuredClone(next)
      reader.request.id+='-'+i
      assert.equal(canonical(accept(reader,read(reader)).answer),canonical(reply.answer))
    }
    assert.equal(canonical(history),before)
  }
})

test('refuse all six canned adapters, a copied plan, a missing cause, revision drift and a crossed reply',async()=>{
  for(const name of Object.keys(operations)){
    const first=invoke(name,run())
    await assert.rejects(verify({[name]:()=>first}),new RegExp(name))
  }
  for(const [name,change] of [
    ['simulation',x=>x.history=run().plan],
    ['simulation',x=>fact(x.history,'R.in').causes=[]],
    ['simulation',x=>fact(x.history,'desk').at=1300],
    ['models',x=>x.plan.calls[0].args.mark='mark@9'],
    ['platform',x=>x.reply.answer.question.trial='other']
  ]){
    await assert.rejects(verify({[name]:input=>{
      const out=operations[name](input)
      change(out)
      return out
    }}),new RegExp(name))
  }
})

test('a resolvable wrong cause, a missing mapping and the wrong boundary order fail independently',()=>{
  const x=run('early')
  const late=structuredClone(x.history)
  const risk=fact(late,'R.in'),seal=fact(late,'seal')
  ;[late.events[risk.order-1],late.events[seal.order-1]]=[seal,risk]
  late.events.forEach((e,i)=>e.order=i+1)
  assert.throws(()=>validate(late),/inbox prefix|cause/)
  const wrong=structuredClone(x.history)
  fact(wrong,'R.in').causes=['P.in']
  assert.throws(()=>validate(wrong),/incorrect cause/)
  const incomplete=structuredClone(x.history)
  delete incomplete.clocks.ledger
  assert.throws(()=>validate(incomplete),/mapping/)
  const record=structuredClone(run().answer)
  record.facts=record.facts.filter(e=>e.id!=='seal')
  assert.equal(diagnose(record).state,'unresolved')
  const effective=ask(run().history,'controller',1352,{effective:1320})
  assert.ok(read(effective).answer.facts.some(e=>e.id==='R.in'&&e.known===1352))
  effective.question.known=1320
  assert.ok(!read(effective).answer.facts.some(e=>e.id==='R.in'))
})

test('a producer may add private provenance without changing answers or coupling the next adapter',async()=>{
  const provenance=[{source:'calculation@1',detail:'Test note'}]
  await verify({...operations,
    models:input=>{
      const out=operations.models(input)
      if(input.application)out.plan.provenance=provenance
      return out
    },
    simulation:input=>{
      if(input.commands.length===1)assert.deepEqual(input.plan.provenance,provenance)
      const out=operations.simulation(input)
      out.history.provenance=provenance
      return out
    },
    platform:input=>{
      const out=operations.platform(input)
      assert.ok(!canonical(out).includes('Test note'))
      return out
    }
  })
})

test('a constant still fails when the adapter correctly refuses obsolete versions',async()=>{
  for(const name in operations){
    const first=invoke(name,run())
    const adapter=input=>{
      if(input.format!==fixture.format)throw Error('obsolete version')
      return structuredClone(first)
    }
    await assert.rejects(verify({[name]:adapter}),new RegExp(name+'.*returned different'))
  }
})
