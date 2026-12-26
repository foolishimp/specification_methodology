import assert from 'node:assert/strict'
import {fixture,compile,simulate,freeze} from './owner.mjs'
import {ask,read,diagnose,accept,canonical} from './reader.mjs'
import {transfers} from './transfer.mjs'
import {navigate,project} from './views.mjs'

export const headless=['models','simulation','platform','analysis']
const steps={
  models:[['publications','application','inputs'],'plan',compile],
  simulation:[['plan','commands'],'history',simulate],
  platform:[['history','question','request','grant'],'reply',read],
  analysis:[['answer'],'diagnosis',({answer})=>diagnose(answer)],
  interaction:[['visit','command'],'nextVisit',navigate],
  visualisation:[['answer','diagnosis','nextVisit'],'scene',project]
}

const {format}=fixture
export const operations=Object.fromEntries(Object.entries(steps).map(([name,[,out,compute]])=>
  [name,input=>{
    assert.equal(input.format,format,'unsupported format')
    return structuredClone({format,[out]:compute(input)})
  }]))

function fields(name,values){
  return structuredClone({format,...Object.fromEntries(steps[name][0].map(k=>[k,values[k]]))})
}

export function invoke(name,values){
  return operations[name](fields(name,values))
}

function prepare(name,x){
  if(name==='platform')Object.assign(x,ask(x.history,'record',x.inputs.through,{},'fixture-'+x.history.trial))
  if(name==='analysis')x.answer=accept(x,x.reply).answer
  if(name==='interaction'){
    const {question}=x.answer
    x.visit={question,focus:'close',camera:'isometric',perspective:'timeline',pinned:false}
    x.command=x.application.rule==='hard' ? {question,type:'camera',value:'top-down'}
      : {question,type:'perspective',value:'systems'}
  }
}

function example(t,rule,source=fixture){
  const x={format,publications:source.publications,application:{...source.application,rule},
    inputs:{...source.inputs,...t},commands:source.commands}
  for(const name in steps){
    prepare(name,x)
    Object.assign(x,invoke(name,x))
  }
  return freeze(x)
}

let cases
export function examples(){
  return cases??=freeze(fixture.trials.flatMap(t=>['hard','wait'].map(rule=>example(t,rule))))
}

// Hold the rule fixed while crossing the cutoff in both directions under new
// run identities. A seeded run also supplies a new policy and actor as data.
export function supplements(tag='sample'){
  const base=fixture.trials[0]
  const sample=(trial,start,deliver)=>({...base,trial,start,deliver,run:tag+'-'+trial})
  const changed=structuredClone(fixture)
  const {application,publications}=changed
  const decision=publications.find(p=>p.definitions.includes(application.flow.decision))
  const id='partial-'+tag+'@2'
  decision.definitions.push(id)
  decision.links.push({type:'rule',from:application.flow.decision,to:id})
  decision.policies[id]={mode:'seal',required:[application.flow.supplied]}
  application.rules.partial=id
  application.actors['desk@1']='Owner '+tag
  application.channels.desk.visible=['observer']
  const revised=JSON.parse(JSON.stringify(changed).replaceAll('valuation@3','work-'+tag+'@9'))
  return [
    example(sample('start-before-late',1319,24),'hard'),
    example(sample('within',1280,24),'hard'),
    example(sample('reverse',1280,22),'wait'),
    example(sample('alternate',1320,24),'partial',revised)
  ]
}

function correction(x){
  const input=fields('simulation',x)
  input.commands.push({type:'correct',at:1357,source:x.plan.protocol.channels.correct.source,target:'desk'})
  return input
}

const visits=[{type:'camera',value:'text'},{type:'perspective',value:'responsibility'},{type:'pin'}]

export function printedExamples(){
  const trials=examples()
  const [x,wait]=trials
  const corrections=[x,wait].map(row=>{
    const input=correction(row)
    return {input,output:operations.simulation(input)}
  })
  const participants=['controller','desk','observer'].flatMap(role=>[1328,1352].map(at=>{
    const query=ask(x.history,role,at,{},'example-'+role+'-'+at)
    const input=fields('platform',query)
    const output=operations.platform(input)
    return {input,output,...invoke('analysis',output.reply)}
  }))
  const commands=visits.map(change=>{
    const input=fields('interaction',{visit:x.visit,command:{question:x.question,...change}})
    const output=operations.interaction(input)
    return {input,output,...invoke('visualisation',{...x,...output})}
  })
  const transfer=transfers().map(query=>{
    const input=fields('platform',query)
    return {input,output:operations.platform(input)}
  })
  return {trials,supplemental:supplements(),corrections,participants,commands,transfer}
}

async function checked(name,adapter,input,expected,label){
  const before=structuredClone(input)
  let given
  try{given=await adapter(input)}
  catch(error){throw new Error(label+' '+name+' refused valid input: '+error.message,{cause:error})}
  assert.deepEqual(input,before,name+' mutated its input')
  assert.deepEqual(JSON.parse(JSON.stringify(given)),given,name+' must return JSON')
  // Internal evidence may travel to the next capability, never through a public read.
  const comparison=structuredClone(given)
  const key=steps[name][1]
  if(['plan','history'].includes(key) && comparison?.[key]?.provenance!==undefined){
    const notes=comparison[key].provenance
    assert.ok(Array.isArray(notes) && notes.every(n=>typeof n.source==='string' && n.source.length &&
      typeof n.detail==='string' && n.detail.length && Object.keys(n).length===2),name+' invalid provenance')
    delete comparison[key].provenance
  }
  assert.deepEqual(comparison,expected,name+' '+label+' returned different '+key)
  return given
}

async function reject(name,adapter,input,label){
  const before=structuredClone(input)
  await assert.rejects(async()=>adapter(input),err=>!err.checkerFailure,name+' must refuse '+label)
  assert.deepEqual(input,before,name+' mutated '+label)
}

async function negative(name,adapter,x){
  const input=fields(name,x)
  await reject(name,adapter,{...structuredClone(input),format:'multiverse.g7-flow/2'},'obsolete version')
  const probes={
    models:[
      ['display field',i=>i.publications[0].camera='text'],
      ['wrong revision',i=>i.inputs.pins[1].id='mark@9'],
      ['substituted publisher',i=>i.publications[0].id='risk@99'],
      ['wrong parent path',i=>i.application.references[1].path=['close@1','check-P@1']],
      ['ambiguous role',i=>i.publications[0].links.push({...i.publications[0].links.find(e=>e.role)})],
      ['wrong unit',i=>i.application.unit='ms'],
      ['missing mapping',i=>delete i.application.mappings.R],
      ['incompatible clock',i=>i.application.clocks.ledger='local-minute'],
      ['wrong calendar',i=>i.application.calendar.deadline='2026-03-06T17:00-04:00']
    ],
    simulation:[
      ['missing mapping',i=>delete i.plan.mappings.R],
      ['substituted operation',i=>i.plan.calls[0].definition='valuation@8'],
      ['missing obligation',i=>delete i.plan.needs.R]
    ],
    platform:[
      ['revocation',i=>i.grant.active=false],
      ['renewed authority',i=>i.grant.id='reissued'],
      ['wrong trial',i=>i.question.trial='other'],
      ['wrong branch',i=>i.question.branch='other'],
      ['unknown prefix',i=>i.question.position++],
      ['missing cause',i=>i.history.events.at(-1).causes=[]],
      ['unrelated cause',i=>i.history.events.at(-1).causes=['P.in']],
      ['undeclared audience',i=>i.history.events.find(e=>e.id==='close').visible.push('observer')],
      ['changed kind',i=>i.history.events.at(-1).kind='decision'],
      ['missing policy',i=>delete i.history.rule],
      ['false packet',i=>{
        const h=i.history
        const {role,...receipt}=h.events.at(-1)
        h.events.push({...receipt,id:'packet',kind:'packet',order:h.events.length+1,
          source:h.rule,causes:['P.in']})
      }],
      ['future cause',i=>i.history.events[0].causes=['close']],
      ['impossible order',i=>i.history.events.at(-1).at=0]
    ],
    interaction:[['expired visit',i=>i.command.question={...i.visit.question,trial:'other'}]],
    visualisation:[['crossed answer',i=>i.nextVisit.question={...i.answer.question,branch:'other'}]]
  }
  for(const [label,alter] of probes[name]??[]){
    const bad=structuredClone(input)
    alter(bad)
    await reject(name,adapter,bad,label)
  }
}

// Cross each operation with both policies on the very same permitted answer.
// A reader may project the P&L receipt without getting the packet decision.
async function viewChecks(adapters,answer,diagnosis,focus){
  const {question}=answer
  const visit={question,focus,camera:'isometric',perspective:'timeline',pinned:false}
  for(const change of visits){
    const command={question,...change}
    const input={visit,command}
    const expected=invoke('interaction',input)
    const {nextVisit}=adapters.interaction ?
      await checked('interaction',adapters.interaction,fields('interaction',input),expected,change.type) : expected
    if(adapters.visualisation){
      const scene={answer,diagnosis,nextVisit}
      await checked('visualisation',adapters.visualisation,fields('visualisation',scene),
        invoke('visualisation',scene),change.type+' '+question.role)
    }
  }
}

async function readers(x,adapters){
  const {history}=x
  const before=canonical(history)
  for(const [role,at] of [['controller',1320],['desk',1328],['controller',1352],['observer',1352]]){
    const query=ask(history,role,at)
    const expected=invoke('platform',query)
    for(const count of [0,1,3]){
      for(let i=0;i<count;i++){
        const pending={...query,request:{...query.request,id:query.request.id+'-'+count+'-'+i}}
        const correct={format,reply:{...expected.reply,request:pending.request}}
        const {reply}=adapters.platform ?
          await checked('platform',adapters.platform,fields('platform',pending),correct,role+' '+at) : correct
        const {answer}=accept(pending,reply)
        assert.equal(canonical(answer),canonical(expected.reply.answer),'permitted bytes differ')
        const expectedDiagnosis=invoke('analysis',{answer})
        const {diagnosis}=adapters.analysis ?
          await checked('analysis',adapters.analysis,fields('analysis',{answer}),expectedDiagnosis,role+' '+at)
          : expectedDiagnosis
        if(count===1 && role==='observer' && adapters.visualisation){
          await viewChecks(adapters,answer,diagnosis,'P.in')
        }
      }
      assert.equal(canonical(history),before,'reader altered the owner')
    }
  }
}

async function variants(adapters,x){
  if(adapters.models){
    const standalone={format,publications:[x.publications[0]],application:null,inputs:null}
    const reversed=fields('models',x)
    reversed.inputs.pins.reverse()
    const weighted=fields('models',x)
    weighted.application.weights={id:'preferences@2',latency:20,cost:80}
    const twice=fields('models',x)
    twice.application.calls.push({id:'valuation-2',definition:'valuation@3'})
    twice.application.references[1].call='valuation-2'
    for(const input of [standalone,reversed,weighted,twice]){
      await checked('models',adapters.models,structuredClone(input),operations.models(input),'binding variant')
    }
  }
  if(adapters.simulation){
    for(const row of [x,examples()[1]]){
      const corrected=correction(row)
      await checked('simulation',adapters.simulation,corrected,operations.simulation(corrected),'correction')
    }
  }
  if(adapters.analysis){
    const partial=fields('analysis',x)
    partial.answer.facts=partial.answer.facts.filter(e=>e.id!=='P.in')
    await checked('analysis',adapters.analysis,partial,operations.analysis(partial),'missing decision evidence')
  }
  if(adapters.platform){
    const through=1320
    const prefix={...x.history,through,events:x.history.events.filter(e=>e.at<=through)}
    const pending=ask(prefix,'record',through)
    await checked('platform',adapters.platform,fields('platform',pending),
      invoke('platform',{...pending,history:x.history}),'truncated prefix')
    const latest=ask(x.history,'controller',1352,{position:'latest'})
    await checked('platform',adapters.platform,fields('platform',latest),invoke('platform',latest),'latest')
  }
}

async function transferChecks(adapters){
  for(const sample of transfers()){
    const query=structuredClone(sample)
    if(query.history.publications && adapters.models){
      const input={format,publications:query.history.publications,application:null,inputs:null}
      const {plan}=await checked('models',adapters.models,input,operations.models(input),'standalone inspection')
      query.history.publications=plan.publications
    }
    if(adapters.platform){
      const result=await checked('platform',adapters.platform,fields('platform',query),
        invoke('platform',sample),query.question.subject)
      accept(query,result.reply)
    }
  }
}

// The oracle stays on the comparison side. Only a single-lane exercise substitutes
// absent neighbours. In a joint exercise adapters receive one another's real JSON.
export async function verify(adapters,challenge){
  const tests=[...examples(),...supplements(challenge?.run)]
  if(challenge)tests.push(example(challenge,'wait'))
  for(const expected of tests){
    const x={format,publications:expected.publications,application:expected.application,
      inputs:expected.inputs,commands:expected.commands}
    const label=x.inputs.trial+'/'+x.application.rule
    for(const name in steps){
      if(!adapters[name] && !headless.includes(name) && !adapters.visualisation)continue
      prepare(name,x)
      const key=steps[name][1]
      const correct={format,[key]:expected[key]}
      const result=adapters[name]?
        await checked(name,adapters[name],fields(name,x),correct,label):correct
      x[key]=result[key]
    }
    if(adapters.interaction||adapters.visualisation)await viewChecks(adapters,x.answer,x.diagnosis,'close')
    if(adapters.platform||adapters.analysis||adapters.visualisation)await readers(x,adapters)
  }
  for(const [name,adapter] of Object.entries(adapters)){
    await negative(name,adapter,tests[0])
  }
  await variants(adapters,tests[0])
  await transferChecks(adapters)
  return tests.length
}
