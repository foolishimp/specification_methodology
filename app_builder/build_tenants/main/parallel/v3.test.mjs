import {test} from 'node:test'
import assert from 'node:assert/strict'
import {localMinute} from '../code/simulation/time.ts'
import {examples, invoke, verify, operations, printedExamples} from './v3/check.mjs'
import {fixture, compile, simulate, validate, traverse} from './v3/owner.mjs'
import {ask, read, accept, refresh, diagnose, canonical} from './v3/reader.mjs'

const run = (trial='baseline',rule='hard') => examples().find(x=>x.inputs.trial===trial && x.application.rule===rule)
const fact = (history,id) => history.events.find(e=>e.id===id)
const answer = (history,role,at) => read(ask(history,role,at)).answer

test('v3 inputs carry no predicted receipt, and typed bindings resolve two pins before either start',()=>{
  const {plan,publications,inputs,application}=run()
  assert.doesNotMatch(JSON.stringify(plan),/"(receipt|events|observations|decisionAt|history)"\s*:/)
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

test('an application path must resolve to the pinned provider and the correct parent',()=>{
  for(const alter of [
    x=>x.publications[0].id='risk@99',
    x=>x.application.references[0].path=['missing@1'],
    x=>x.application.references[1].path=['close@1','check-P@1'],
    x=>x.application.references[0].id='',
    x=>x.publications.push({...x.publications[0],definitions:[],links:[]})
  ]){
    const x=structuredClone(run())
    alter(x)
    assert.throws(()=>compile(x))
  }
})

test('a packet, changed audience or changed event kind cannot enter a blocked history',()=>{
  for(const alter of [
    h=>{
      const {role,...receipt}=h.events.at(-1)
      h.events.push({...receipt,id:'packet',kind:'packet',order:h.events.length+1,source:h.rule,causes:['P.in']})
    },
    h=>fact(h,'P.in').inputs={risk:'hidden'},
    h=>fact(h,'close').visible.push('observer'),
    h=>delete h.rule,
    h=>fact(h,'R.in').kind='decision',
    h=>fact(h,'close').inputs.hidden=true,
    h=>fact(h,'P.in').role='R',
    h=>fact(h,'seal').scope='desk'
  ]){
    const h=structuredClone(run().history)
    alter(h)
    assert.throws(()=>read(ask(h,'observer',1352)))
  }
  const ready=structuredClone(run('early').history)
  fact(ready,'packet').causes=['P.in']
  assert.throws(()=>validate(ready))
})

test('a client checks the actual answer times and request instance without owner access',()=>{
  const h=run().history
  const pending=ask(h,'controller',1320)
  const valid=read(pending)
  const client={...pending}
  delete client.history
  assert.equal(accept(client,valid).freshness,'confirmed')
  const future=read(ask(h,'controller',1352)).answer.facts.at(-1)
  for(const extra of [future,{...future,at:1320},{...future,at:1320,known:1320,effective:1321}]){
    const crossed=structuredClone(valid)
    crossed.answer.facts.push(extra)
    assert.throws(()=>accept(client,crossed))
  }
  const next=()=>ask(h,'controller',1320,{position:'latest'})
  const first=next(),second=next()
  assert.notEqual(first.request.id,second.request.id)
  assert.throws(()=>accept(second,read(first)))
  const old=read(first)
  first.question.branch='other'
  assert.equal(old.answer.question.branch,h.branch)
})

test('a partial answer cannot establish an outcome with missing evidence',()=>{
  for(const x of [run(),run('early'),run('baseline','wait')]){
    const partial=structuredClone(x.answer)
    partial.facts=partial.facts.filter(e=>e.id!=='P.in')
    assert.equal(diagnose(partial).state,'unresolved')
    assert.ok(!diagnose(partial).evidence.includes('P.in'))
  }
})

test('the policy cannot stand in for a visit command or a permitted scene',async()=>{
  const canned=({format,visit,command})=>{
    if(format!==fixture.format || visit.question.trial!==command.question.trial)throw Error('invalid')
    const state=visit.question.trial.endsWith('/hard@1')?{camera:'top-down'}:{perspective:'systems'}
    return {format,nextVisit:{...visit,...state}}
  }
  await assert.rejects(verify({interaction:canned}),/interaction .*different nextVisit/)
  await assert.rejects(verify({visualisation:input=>{
    const out=operations.visualisation(input)
    if(input.answer.question.role==='observer')out.scene.label='packet ready'
    return out
  }}),/visualisation .*different scene/)
})

test('an older confirmation cannot move latest backwards, but an explicit historical pin works',()=>{
  const history=run('baseline','wait').history
  const pending=ask(history,'controller',1320,{position:'latest'})
  const confirmed=accept(pending,read(pending))
  const prefix={...history,through:1320,events:history.events.filter(e=>e.at<=1320)}
  const regressed=read({...pending,history:prefix})
  assert.throws(()=>accept(pending,regressed))
  const {question,request,grant}=pending
  assert.throws(()=>accept({question,request,grant},regressed,refresh(confirmed,'failed')))
  const pin=ask(history,'controller',1320)
  assert.equal(accept(pin,read(pin),confirmed).answer.confirmed.through,1320)
})

test('a valid late admission from a waiting trial cannot reopen a hard decision',()=>{
  const h=structuredClone(run().history)
  const admission=structuredClone(fact(run('baseline','wait').history,'admit-R'))
  admission.order=h.events.length+1
  admission.source=h.rule
  admission.causes=['R.in',h.rule]
  h.events.push(admission)
  assert.throws(()=>validate(h))
})

test('hard decisions cannot be keyed to scheduled start or the published successful trial',async()=>{
  for(const seed of [4242,815,999983]){
    const challenge={...fixture.trials[0],run:'variant-'+seed,trial:'variant'}
    for(const guess of [plan=>plan.start<plan.cutoff,plan=>plan.trial.startsWith('run-56/')]){
      await assert.rejects(verify({simulation:input=>{
        const result=operations.simulation(input)
        if(input.plan.rule===fixture.application.rules.hard){
          const decision=fact(result.history,'close')
          decision.state=guess(input.plan)?'ready':'blocked'
        }
        return result
      }},challenge),/simulation .*different history/)
    }
  }
})

test('a new rule, owner, operation pin and audience work without looking up G7 names',()=>{
  const x=structuredClone(run())
  const [work,decision]=x.publications
  const id='third@8'
  decision.definitions.push(id)
  decision.links.push({from:'D@1',type:'rule',to:id})
  decision.policies[id]={mode:'seal',required:['P']}
  x.application.rules.extra=id
  x.application.rule='extra'
  x.application.actors['desk@1']='Alternate desk'
  x.application.channels.desk.visible=['observer']
  const renamed=JSON.parse(JSON.stringify(x).replaceAll('valuation@3','price@19'))
  const plan=compile(renamed)
  const h=simulate({plan,commands:x.commands})
  assert.equal(plan.calls[0].definition,'price@19')
  assert.equal(fact(h,'close').state,'ready')
  assert.equal(fact(h,'close').inputs.R.required,false)
  assert.equal(fact(h,'desk').actor,'Alternate desk')
  assert.ok(answer(h,'observer',1328).facts.some(e=>e.id==='desk'))
  assert.ok(!answer(h,'desk',1328).facts.some(e=>e.id==='desk'))
  assert.throws(()=>simulate({plan:{...plan,rule:'not-published@9'},commands:x.commands}))
})

test('responsibility follows permitted ownership without changing time, camera or cost',()=>{
  const x=run()
  const before=canonical(x)
  const scene=(perspective,camera='text')=>invoke('visualisation',{...x,nextVisit:{...x.nextVisit,perspective,camera}}).scene
  const time=scene('timeline').lanes
  const byOwner=scene('responsibility').lanes
  assert.notDeepEqual(byOwner,time)
  assert.deepEqual(byOwner,[...time].sort((a,b)=>a.actor.localeCompare(b.actor)))
  assert.deepEqual(scene('responsibility','isometric').lanes,byOwner)
  assert.ok(x.answer.relations.some(r=>r.type==='owner'&&r.to==='desk@1'))
  assert.equal(canonical(x),before)
})

test('receipt evidence is ordered by arrival and waiting never decides before the cutoff',()=>{
  const x=run('baseline','wait')
  const plan=compile({...x,inputs:{...x.inputs,start:1280,deliver:22}})
  const h=simulate({plan,commands:x.commands})
  assert.equal(fact(h,'R.in').at,1310)
  assert.equal(fact(h,'close').at,1320)
  assert.deepEqual(fact(h,'consume').causes.slice(1,5),['R.in','admit-R','P.in','admit-P'])
  assert.deepEqual(diagnose(run('withheld').answer).mechanism,['start','calculated','recorded','desk'])
  assert.equal(diagnose(run('withheld').answer).durations,null)
})

test('the permitted record connects the producer and its parts, never an invisible event',()=>{
  const x=run()
  const byType=type=>x.answer.relations.filter(e=>e.type===type)
  assert.deepEqual(byType('producer'),[{event:'start',type:'producer',from:'R@3',to:'valuation@3'}])
  assert.deepEqual(byType('part'),[{event:'start',type:'part',from:'valuation@3',to:'calculation@1'}])
  for(const role of ['observer','controller','desk']){
    const seen=answer(x.history,role,1352)
    assert.ok(seen.relations.every(r=>r.type==='owner' && seen.facts.some(e=>e.id===r.event)))
    assert.ok(!('path' in seen))
  }
  const missing=structuredClone(x.answer)
  missing.relations=missing.relations.filter(r=>r.event!=='start')
  assert.throws(()=>invoke('visualisation',{...x,answer:missing,nextVisit:{...x.nextVisit,perspective:'responsibility'}}))
})

test('incompatible clocks and an absent or downgraded protocol never authorise a trial',()=>{
  const x=run()
  const application=structuredClone(x.application)
  application.clocks.ledger='local-minute'
  assert.throws(()=>compile({...x,application}),/conversion/)
  for(const protocol of [undefined,{type:'observed/1'},{type:'other'}]){
    assert.throws(()=>validate({...x.history,protocol}))
  }
})

test('the decision mode and obligations come from the publication even with a misleading name',()=>{
  const x=structuredClone(run())
  x.publications[1].policies['hard@1'].mode='wait'
  const history=simulate({plan:compile(x),commands:x.commands})
  assert.equal(fact(history,'close').state,'waiting')
  assert.equal(fact(history,'ready').at,1352)
  x.publications[1].policies['hard@1'].required=['unresolved']
  assert.throws(()=>compile(x),/obligation/)
})

test('the public examples include both corrections, each audience and each local control',()=>{
  const {trials,supplemental,corrections,participants,commands,transfer}=printedExamples()
  assert.deepEqual([trials.length,supplemental.length,transfer.length],[12,4,15])
  assert.deepEqual([...new Set(participants.map(x=>x.input.question.role))],['controller','desk','observer'])
  assert.deepEqual(commands.map(x=>x.input.command.value??x.input.command.type),['text','responsibility','pin'])
  corrections.forEach(({output:{history:h}},i)=>{
    assert.equal(fact(h,'correct').at,1357)
    assert.deepEqual(h.events.slice(0,-1),trials[i].history.events)
    assert.equal(!!fact(h,'packet'),i===1)
  })
})
