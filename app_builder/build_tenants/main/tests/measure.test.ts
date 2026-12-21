import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,WorldTrace,bindingIssue,comparisonIssue,defaultKind,describe,emptyWorld,evaluateWorld,
  examples,exampleWorld,kinds,makeNode,nodeUnit,validateFields} from '../code/world.ts'
import {createRuntime,ok,type Model} from '../code/world-core.ts'

const node=(w:World,id:string)=>w.nodes.find(n=>n.id===id)!
const step=(w:World,id:string)=>evaluateWorld(w,[id]).steps.find(s=>s.id===id)!
const cases=[
  ['settlement','price','cents','amount','$4,250.00','3.60','$4,500.00'],
  ['energy','power','value','energy','15 kWh','4','12 kWh'],
  ['manufacturing','accepted','value','throughput','60 pieces/h','75','50 pieces/h']
]
for(const [id,input,key,output,before,edit,after] of cases){
  test(id+' uses its declared inputs, compares a revision and replays the original pin',()=>{
    const original=exampleWorld(id)
    const pinned=JSON.stringify(original)
    const result=step(original,output)
    assert.equal(result.value,before)
    assert.match(result.detail,/Assumed.*·/)
    const revised=World.parse(JSON.parse(pinned))
    node(revised,input).params[key]=edit
    assert.equal(step(revised,output).value,after)
    assert.equal(comparisonIssue(original,output,revised,output),undefined)
    assert.deepEqual(step(World.parse(JSON.parse(pinned)),output),result)
    assert.equal(JSON.stringify(original),pinned)
    node(revised,input).basis='unknown'
    assert.equal(step(revised,input).status,'unknown')
    assert.equal(step(revised,output).status,'blocked')
    assert.ok(comparisonIssue(original,output,revised,output))
    revised.nodes=revised.nodes.filter(n=>n.id!==input)
    assert.match(step(revised,output).detail,new RegExp(input,'i'))
  })
}

test('The same descriptors drive all examples and an empty form. Unselected data does not leak into records',()=>{
  for(const [id] of cases)assert.ok(examples.some(x=>x.id===id))
  assert.throws(()=>exampleWorld('no-example'))
  for(const kind of kinds()){
    const d=describe(kind),n=makeNode(kind,'d')
    assert.equal(kind.split('/')[0],d.model+'@'+d.revision)
    for(const text of [d.category,d.owner,d.meaning,d.constraints,d.effects,d.comparison,d.label,d.unit])assert.ok(text)
    assert.deepEqual(Object.keys(n.params),d.fields.map(f=>f.key))
    assert.deepEqual(n.inputs,d.ports.map(()=>''))
  }
  for(const id of ['energy','manufacturing'])assert.doesNotMatch(JSON.stringify(exampleWorld(id)),/price|cents|money|decision|calendar|USD/i)
})

test('Incompatible quantities with the same visible name and category do not bind, calculate or compare',()=>{
  const w=exampleWorld('energy'),p=node(w,'power'),energy=node(w,'energy')
  const reading={...makeNode('energy@1/reading','meter',p.name),claim:p.claim,source:p.source,basis:p.basis}
  reading.params.value='5'
  w.nodes.push(reading)
  assert.equal(describe(reading.kind).category,describe(p.kind).category)
  assert.equal(nodeUnit(reading),'kWh')
  assert.equal(nodeUnit(p),'kW')
  assert.match(bindingIssue(energy,0,reading)!,/kW.*kWh|kWh.*kW/)
  assert.ok(comparisonIssue(w,'power',w,'meter'))
  for(const [id,,,output] of [cases[0],cases[2]])assert.ok(comparisonIssue(w,'energy',exampleWorld(id),output))
  energy.inputs[0]=reading.id
  assert.match(step(w,'energy').detail,/kWh/)
  assert.equal(step(w,'duration').value,'3 h')
  energy.inputs[0]=p.id
  p.params.unit='kWh'
  assert.match(bindingIssue(energy,0,p)!,/kWh/)
  assert.ok(validateFields(p))
  assert.equal(step(w,'energy').status,'blocked')
})

test('Missing interval evidence leaves measured power available and zero is distinct from missing',()=>{
  const w=exampleWorld('energy'),p=node(w,'power'),t=node(w,'duration')
  t.source=''
  assert.equal(step(w,'power').value,'5 kW')
  assert.equal(step(w,'energy').status,'blocked')
  t.source='Interval log'
  p.params.value='0'
  assert.equal(step(w,'energy').value,'0 kWh')
  p.params.value=''
  assert.equal(step(w,'energy').status,'blocked')
  const m=exampleWorld('manufacturing')
  node(m,'duration').params.value='0'
  assert.notEqual(step(m,'throughput').status,'ok')
  node(m,'duration').params.value='1'
  node(m,'accepted').params.value='0.5'
  assert.notEqual(step(m,'throughput').status,'ok')
})

test('An author can define an unfamiliar measure and perform explicit compatible operations',()=>{
  const w={...emptyWorld(),purpose:'Size local inventory'}
  function input(id:string,value:string){
    const n=makeNode(defaultKind,id,'Stock')
    Object.assign(n,{params:{value,unit:'crates'},claim:'Counted',source:'Dock',basis:'observed'})
    return n
  }
  const a=input('a','5'),b=input('b','2')
  w.nodes.push(a,b)
  for(const [op,expected] of [['add','7 crates'],['subtract','3 crates'],['ratio','2.5']]){
    const rule=makeNode('measure@1/'+op,op,op)
    Object.assign(rule,{claim:'Apply rule',source:'Plan',inputs:['a','b']})
    w.nodes.push(rule)
    assert.equal(step(w,op).value,expected)
  }
  b.params.unit='units'
  assert.match(step(w,'add').detail,/unit/i)
  assert.ok(comparisonIssue(w,'a',w,'b'))
  b.params.unit='crates';b.params.value='0'
  assert.equal(step(w,'ratio').status,'blocked')
  a.basis='unknown'
  assert.equal(step(w,'add').status,'blocked')
})

test('Strict pins and field shapes protect stored records, including trace kinds. A missing revision stops only its branch',()=>{
  const w=exampleWorld('energy'),trace=evaluateWorld(w)
  const malformed=structuredClone(w)
  node(malformed,'power').params.injected='0'
  assert.equal(World.safeParse(malformed).success,false)
  for(const bad of ['power','energy@2/power','energy@1/unknown']){
    node(w,'power').kind=bad
    assert.equal(World.safeParse(w).success,false)
    assert.equal(WorldTrace.safeParse({...trace,steps:trace.steps.map(s=>({...s,kind:bad}))}).success,false)
  }
  const result=evaluateWorld(w,['energy','duration'])
  assert.match(result.issues.join(' '),/energy@1\/unknown/)
  assert.equal(result.steps.find(s=>s.id==='duration')?.value,'3 h')
})

test('The compatibility adapter reads original untagged nodes and traces without rewriting either',()=>{
  const legacy={id:'legacy',name:'Legacy',purpose:'Confirm',links:[],outputs:['old'],nodes:[{
    id:'old',kind:'price',name:'Old price',claim:'Published',source:'Desk',at:'2026-03-06',basis:'observed',inputs:[],
    x:1,y:2,text:'',quantity:1,unit:'MMBtu',cents:340,date:'',from:'',through:'',closed:[],weekends:true,days:1,decision:'pending'
  }]}
  const trace={ok:true,issues:[],steps:[{id:'old',kind:'price',name:'Old price',at:'2026-03-06',inputs:[],
    status:'ok',value:'$3.40 / MMBtu',detail:'Unit price in USD. Observed · Published · Desk'}]}
  const bytes=JSON.stringify([legacy,trace])
  const w=World.parse(legacy)
  assert.deepEqual(w.nodes[0].params,{cents:'3.40',unit:'MMBtu'})
  assert.deepEqual(evaluateWorld(w),WorldTrace.parse(trace))
  assert.equal(JSON.stringify([legacy,trace]),bytes)
  assert.equal(World.safeParse({...legacy,format:'world/2'}).success,false)
  assert.equal(WorldTrace.safeParse({...trace,format:'trace/2'}).success,false)
})

test('A separate model implements new units, formatting and a rule without changing the graph engine',()=>{
  const model:Model={id:'printing',revision:'3',category:'Printing',owner:'Press',operations:{
    sheet:{label:'Sheet',icon:'record',meaning:'A sheet from the tray',unit:'sheet',constraints:'One sheet',
      run:()=>ok('One sheet','From the tray',1)},
    faces:{label:'Duplex',icon:'operation',meaning:'Print both faces',unit:'faces',constraints:'Duplex only',
      ports:[{kind:'printing@3/sheet',label:'Paper'}],
      run:(_n,[sheet])=>ok('Both sides','Counted faces',Number(sheet.raw)*2)}
  }}
  const rt=createRuntime([model])
  const w={...emptyWorld(),purpose:'Check a duplex run',outputs:['sides']}
  for(const [op,id,inputs] of [['sheet','s',[]],['faces','sides',['s']]] as const){
    const n=rt.makeNode('printing@3/'+op,id,id)
    Object.assign(n,{inputs:[...inputs],source:'Spec',claim:'One',basis:'assumed'})
    w.nodes.push(n)
  }
  assert.equal(rt.evaluateWorld(w).steps.at(-1)?.value,'Both sides')
  assert.equal(World.safeParse(w).success,false)
  assert.throws(()=>createRuntime([model,model]))
  assert.throws(()=>createRuntime([{...model,revision:'latest'}]))
  assert.throws(()=>createRuntime([{...model,operations:{faces:model.operations.faces}}]))
})

test('Blank observed values require an edit, while an explicitly unknown observation remains authorable',()=>{
  const w=exampleWorld('settlement'),p=node(w,'price')
  p.params.cents=''
  assert.match(validateFields(p)!,/nonnegative/)
  p.basis='unknown'
  assert.equal(validateFields(p),undefined)
  assert.equal(step(w,'price').status,'unknown')
  node(w,'amount').inputs[1]='calendar'
  assert.equal(step(w,'amount').detail.split(' Assumed')[0],'Price needs price. Settlement calendar supplies calendar.')
})

test('A model cannot attach an incompatible unit to an existing fixed output',()=>{
  const model:Model={id:'laboratory',revision:'1',category:'Lab',owner:'Lab',operations:{
    distance:{label:'Distance',icon:'measure',meaning:'Length',constraints:'Measured',unit:'m',run:()=>ok('1 m','',1)},
    wrong:{label:'Time',icon:'measure',meaning:'Time',constraints:'Measured',unit:'h',output:'laboratory@1/distance',run:()=>ok('1 h','',1)}
  }}
  assert.throws(()=>createRuntime([model]),/unit/)
})
