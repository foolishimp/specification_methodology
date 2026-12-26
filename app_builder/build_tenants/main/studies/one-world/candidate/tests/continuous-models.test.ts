import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compile} from '../code/simulation/continuous/models/index.ts'

// Inputs only: expectations below derive from the contract, not the test oracle.
const source=JSON.parse(readFileSync(new URL('../parallel/g7-v3.json',import.meta.url),'utf8'))
function input(){return structuredClone({format:source.format,publications:source.publications,
  application:{...source.application,rule:'hard'},inputs:{...source.inputs,...source.trials[0]}})}
function plan(x=input()){return compile(x).plan as any}

test('standalone publication retains links, no consumer or forecast',()=>{
  const publications=[source.publications[0]]
  const before=structuredClone(publications)
  const p=compile({format:source.format,publications,application:null,inputs:null}).plan as any
  assert.deepEqual(p.publications,before)
  assert.equal(p.trial,undefined)
  assert.equal(p.protocol,undefined)
  p.publications[0].owner='changed downstream'
  assert.deepEqual(publications,before)
})
test('pins, typed links and paths resolve without mutating input',()=>{
  const x=input(), before=structuredClone(x), p=plan(x)
  assert.deepEqual(x,before)
  assert.equal(p.protocol.operation,'valuation@3')
  assert.deepEqual(p.protocol.args,{trade:'trade@2',mark:'mark@3'})
  assert.deepEqual(p.references,x.application.references)
  assert.deepEqual(p.pins.map((p:any)=>p.id),['trade@2','mark@3','P@3'])
  assert.equal(p.cutoff,1320)
  assert.equal(p.trial,x.inputs.run+'/'+x.application.rules.hard)
  assert.equal(p.observations,undefined)
  assert.equal(p.events,undefined)
  x.inputs.pins.reverse()
  assert.deepEqual(plan(x),p)
})
test('two references cost once; distinct calls cost twice',()=>{
  const x=input(), p=plan(x)
  assert.equal(p.costMinutes,x.inputs.compute)
  x.application.calls.push({id:'second-performance',definition:x.application.calls[0].definition})
  x.application.references[1].call='second-performance'
  const q=plan(x)
  assert.equal(q.costMinutes,2*p.costMinutes)
  assert.equal(q.calls.length,2)
  assert.notEqual(q.calls[0].id,q.calls[1].id)
})
test('weights and an additional valid perspective leave provider and work intact',()=>{
  const x=input(), before=structuredClone(x.publications), p=plan(x)
  x.application.weights={id:'reversed@1',latency:20,cost:80}
  const q=plan(x)
  assert.deepEqual({...q,weights:p.weights},p)
  x.application.references.push({id:'third-view',path:['desk@1','risk@3'],call:'valuation-1'})
  const r=plan(x)
  assert.equal(r.costMinutes,p.costMinutes)
  assert.deepEqual(r.calls,p.calls)
  assert.deepEqual(r.protocol,p.protocol)
  assert.deepEqual(x.publications,before)
})
test('new policy, operation and actor come from declarations',()=>{
  const x=JSON.parse(JSON.stringify(input()).replaceAll('valuation@3','independent-op@8'))
  const d=x.publications[1], id='different-choice@5'
  d.definitions.push(id)
  d.links.push({from:'D@1',type:'rule',to:id})
  d.policies[id]={mode:'seal',required:['P']}
  x.application.rules.changed=id
  x.application.rule='changed'
  x.application.actors['desk@1']='A different owner'
  const p=plan(x)
  assert.deepEqual(p.protocol.policy,{id,mode:'seal',required:['P']})
  assert.equal(p.protocol.operation,'independent-op@8')
  assert.equal(p.protocol.channels.start.actor,'A different owner')
})
const invalid: [string,(x:any)=>void][]=[
  ['camera',x=>x.publications[0].camera='text'],
  ['consumer dependency',x=>x.publications[0].application='view@1'],
  ['stale mark',x=>x.inputs.pins[1].id='mark@9'],
  ['substituted publication',x=>x.publications[0].id='risk@99'],
  ['ambiguous operand',x=>x.publications[0].links.push({...x.publications[0].links.find((e:any)=>e.role)})],
  ['wrong parent path',x=>x.application.references[1].path=['close@1','check-P@1']],
  ['incompatible unit',x=>x.application.unit='ms'],
  ['missing clock mapping',x=>delete x.application.mappings.R],
  ['incompatible clock',x=>x.application.clocks.ledger='local-minute'],
  ['incorrect timezone offset',x=>x.application.calendar.deadline='2026-03-06T17:00-04:00'],
  ['unknown rule',x=>x.application.rule='missing'],
  ['undeclared policy',x=>delete x.publications[1].policies['hard@1']],
  ['duplicate performance',x=>x.application.calls.push({...x.application.calls[0]})],
  ['unknown call',x=>x.application.references[0].call='missing'],
  ['duplicate pin',x=>x.inputs.pins.push({...x.inputs.pins[0]})],
  ['unavailable operand at start',x=>x.inputs.pins[0].at=x.inputs.start+1],
  ['negative duration',x=>x.inputs.compute=-1],
  ['ambiguous owner',x=>x.publications[0].links.push({from:'valuation@3',type:'owner',to:'ledger@1'})],
  ['unmapped audience',x=>x.application.channels.desk.visible=['missing-role']],
  ['obsolete format',x=>x.format='multiverse.g7-flow/2'],
]
for(const [label,mutate] of invalid)test('refuses '+label+' without mutation',()=>{
  const x=input();mutate(x);const before=structuredClone(x)
  assert.throws(()=>compile(x));assert.deepEqual(x,before)
})
test('four subject catalogues use identical inspection and preserve unresolved references',()=>{
  for(const id of ['method-example','builder-example','recovery-example','shipment-example']){
    const publication={format:'multiverse.model/1',id,revision:'2',owner:id+' owner',
      title:id,summary:'Partial model',items:[{id:'open',title:'Open obligation',basis:'unknown'}],
      links:[{from:'open',label:'needs evidence',kind:'relation',to:{model:'absent',revision:'7',item:'proof'}}]}
    const p=compile({format:source.format,publications:[publication],application:null,inputs:null}).plan as any
    assert.deepEqual(p.publications,[publication]);assert.equal(p.events,undefined)
  }
})
