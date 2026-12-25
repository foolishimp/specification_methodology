// Test-side reference calculations. No lane imports or browser dependencies.
import assert from 'node:assert/strict'
import {isDeepStrictEqual} from 'node:util'
import {application,bind,theory} from '../code/simulation/stacks/model.ts'
import {stackPin} from '../code/simulation/stacks/check.mjs'
import {decide,cutoffMinute,localMinute,mappedReceipt} from '../code/simulation/time.ts'
import fixture from './g7-v2.json' with {type:'json'}

export const steps=[
  ['models',['scenario'],'plan'],
  ['simulation',['plan'],'trace'],
  ['analysis',['plan','trace','visit'],'diagnosis'],
  ['interaction',['visit','command'],'nextVisit'],
  ['visualisation',['trace','diagnosis','nextVisit'],'scene'],
  ['platform',['plan','trace','nextVisit','saved','session'],'reopened']
]

function compile(s){
  const {rule,calendar}=s
  assert.equal(s.application,application.id)
  assert.equal(s.stack,theory[0].revision)
  assert.equal(s.unit,'ms')
  assert.equal(calendar.unit,'utc-minute')
  assert.equal(s.weights.owner,application.owner)
  assert.equal(s.weights.latency+s.weights.cost,100)
  assert.equal(rule.id,rule.policy==='cutoff'?'receipt-by-close@1':'wait-for-receipts@1')
  const serviceByWorkers=Object.fromEntries([3,4].map(workers=>
    [workers,bind({...theory[0],workers}).resources.elapsed]))
  return {...s,operation:application.operation,batchSize:application.count,serviceByWorkers,
    cutoff:cutoffMinute(calendar.day,calendar.zone,calendar.deadline),
    schedule:'fifo-retain-at-start@1',requirement:'G7.arrival-limit@1',
    sources:{application:application.revision,stack:s.stack,calendar:calendar.id,
      evidence:'theory',pin:stackPin,capacity:'stacks/capacity.ts#allocate',rule:rule.id}}
}

function simulate(plan){
  const batches=[]
  for(const [i,arrival] of plan.arrivals.entries()){
    const prior=batches.at(-1)
    const start=Math.max(arrival,prior?.occurred??0)
    const [at,workers]=plan.workers.findLast(([time])=>time<=start)
    const occurred=start+plan.serviceByWorkers[workers]
    const cause=['arrival:'+(i+1),'capacity:'+at]
    if(start>arrival)cause.push(prior.id)
    batches.push({id:'batch:'+(i+1),cause,actor:'pool',source:plan.schedule,
      arrival,start,workers,clock:'elapsed-ms',occurred,recorded:occurred,visible:{controller:occurred}})
  }
  const inputs=[
    ...plan.arrivals.map((time,i)=>({id:'arrival:'+(i+1),time,source:plan.application})),
    ...plan.workers.map(([time,workers])=>({id:'capacity:'+time,time,workers,source:plan.stack}))
  ]
  return {inputs,batches,observations:plan.observations}
}

function diagnose(plan,trace,visit){
  assert.equal(visit.role,plan.rule.role)
  const close=decide({...plan.rule,cutoff:plan.cutoff},trace.observations,visit.asOf)
  const receipts={}
  for(const f of trace.observations){
    const time=mappedReceipt(plan.rule,f)
    if(time!==null&&time<=visit.asOf)receipts[f.id]=time
  }
  return {receipts,wait:trace.batches.map(b=>b.start-b.arrival),
    lateBy:trace.batches.map(b=>Math.max(0,b.occurred-b.arrival-plan.deadline)),
    close:{...close,actor:plan.rule.role,source:plan.rule.id,calendar:plan.calendar}}
}

function scene(trace,diagnosis,visit){
  const i=visit.batch-1, batch=trace.batches[i]
  const {close}=diagnosis, {day,zone,readerZone}=close.calendar
  const risk=trace.observations.find(f=>f.clock==='risk')
  const received=diagnosis.receipts[risk?.id]
  return {batch:visit.batch,projection:visit.projection,workers:batch.workers,
    wait:diagnosis.wait[i],lateBy:diagnosis.lateBy[i],cause:batch.cause,
    decision:close.state,rule:close.source,missing:close.missing,
    ...(Number.isSafeInteger(received)&&received<=visit.asOf?
      {receipt:localMinute(day,received,zone),reader:localMinute(day,received,readerZone)}:{})}
}

function restore({plan,trace,nextVisit,saved,session}){
  if(!isDeepStrictEqual(saved.plan,plan)||!isDeepStrictEqual(saved.trace,trace)||
     !isDeepStrictEqual(saved.visit,nextVisit))throw Error('Saved plan, history or visit differs')
  const {recipient,origin,action}=session
  return {...nextVisit,playing:false,sharing:false,authority:[],
    recipientBatch:action==='follow'?origin.batch:recipient.batch}
}

const run={
  models:({scenario})=>compile(scenario),
  simulation:({plan})=>simulate(plan),
  analysis:({plan,trace,visit})=>diagnose(plan,trace,visit),
  interaction:({visit,command})=>({...visit,projection:command.value}),
  visualisation:({trace,diagnosis,nextVisit})=>scene(trace,diagnosis,nextVisit),
  platform:restore
}
export const reference=Object.fromEntries(steps.map(([name,,output])=>[name,input=>{
  if(input.format!==fixture.format)throw Error('Unsupported format')
  return {format:input.format,[output]:structuredClone(run[name](input))}
}]))

function inputFor(fields,values){
  const input={format:values.format}
  for(const key of fields)input[key]=structuredClone(values[key])
  return input
}

function save(values){
  const {plan,trace,nextVisit:visit}=values
  return structuredClone({plan,trace,visit})
}

export function examples(){
  return ['baseline','variant','at-cutoff','unmapped'].map(kind=>{
    const {second,...v}=structuredClone(fixture)
    if(kind!=='baseline')Object.assign(v.scenario.rule,second.rule)
    if(kind==='variant'){
      v.scenario.workers=second.workers
      v.command=second.command
      v.session.action=second.action
    }
    if(kind==='at-cutoff')v.visit.asOf=1320
    if(kind==='unmapped')delete v.scenario.rule.mappings.risk
    for(const [name,fields] of steps){
      if(name==='analysis')v.visit.at=v.trace.batches[v.visit.batch-1].occurred
      if(name==='platform')v.saved=save(v)
      Object.assign(v,reference[name](inputFor(fields,v)))
    }
    return {kind,...v}
  })
}

// Allow extra evidence on internal records, but never relax list lengths,
// required values or the privacy boundary at the two visible outputs.
function required(actual,expected,label){
  if(expected===null||typeof expected!=='object')return assert.deepEqual(actual,expected,label)
  assert.ok(actual&&typeof actual==='object'&&Array.isArray(actual)===Array.isArray(expected),label)
  if(Array.isArray(expected))assert.equal(actual.length,expected.length,label)
  for(const key of Object.keys(expected)){
    assert.ok(Object.hasOwn(actual,key),label+'.'+key)
    required(actual[key],expected[key],label+'.'+key)
  }
}

export async function verify(adapters){
  for(const expected of examples()){
    const v=structuredClone(expected)
    for(const [name,fields,output] of steps){
      const invoke=adapters[name]
      if(!invoke)continue
      const label=name+' '+expected.kind
      if(name==='platform')v.saved=save(v)
      const input=inputFor(fields,v),before=structuredClone(input)
      const given=await invoke(input)
      assert.deepEqual(input,before,label+' mutated its input')
      assert.deepEqual(Object.keys(given).sort(),['format',output].sort(),label)
      assert.equal(given.format,v.format,label)
      assert.deepEqual(JSON.parse(JSON.stringify(given)),given,label+' must return JSON')
      if(['scene','reopened'].includes(output))assert.deepEqual(given[output],expected[output],label)
      else required(given[output],expected[output],label)
      v[output]=given[output]
      await assert.rejects(async()=>invoke({...structuredClone(before),format:'unknown'}),undefined,label+' format')
      if(name==='platform'&&expected.kind==='variant'){
        for(const field of ['plan','trace','visit']){
          const altered=structuredClone(before)
          if(field==='plan')altered.saved.plan.stack='different'
          if(field==='trace')altered.saved.trace.batches[0].occurred++
          if(field==='visit')altered.saved.visit.batch++
          await assert.rejects(async()=>invoke(altered),undefined,label+' accepted altered '+field)
        }
      }
    }
  }
}
