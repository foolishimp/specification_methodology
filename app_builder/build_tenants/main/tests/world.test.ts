import { test } from 'node:test'
import assert from 'node:assert/strict'
import { World, WorldTrace, sampleWorld, alternateWorld, emptyWorld, makeNode, evaluateWorld, ports, outputKind } from '../code/world.ts'

function node(world:World,id:string){return world.nodes.find(n=>n.id===id)!}
function step(world:World,id:string){return evaluateWorld(world).steps.find(n=>n.id===id)!}

test('A delivery combines two branches once. A second delivery uses separate IDs and the same operations',()=>{
  const w=sampleWorld()
  const trace=evaluateWorld(w)
  assert.equal(trace.ok,true)
  assert.deepEqual(trace.issues,[])
  assert.deepEqual(WorldTrace.parse(JSON.parse(JSON.stringify(trace))),trace)
  assert.equal(new Set(trace.steps.map(s=>s.id)).size,8)
  assert.equal(step(w,'amount').value,'$4,250.00')
  assert.equal(step(w,'due').value,'2026-03-10')
  assert.equal(step(w,'due').at,'2026-03-06')
  assert.match(step(w,'review').value,/approved.*simulat/i)
  assert.equal(step(w,'decision').value,'Would approve')
  assert.deepEqual(trace.steps.slice(-2).map(s=>s.id),['decision','review'])
  const other=alternateWorld()
  assert.ok(other.nodes.every(n=>!w.nodes.some(a=>a.id===n.id)))
  const alt=evaluateWorld(other)
  assert.equal(alt.ok,true)
  assert.equal(alt.steps.find(s=>s.kind==='settlement@1/multiply')?.value,'$2,400.00')
  assert.equal(alt.steps.find(s=>s.kind==='settlement@1/offset')?.value,'2026-04-07')
  assert.equal(alt.steps.at(-1)?.kind,'settlement@1/gate')
  other.nodes.find(n=>n.kind==='settlement@1/decision')!.params.decision='refused'
  assert.equal(evaluateWorld(other).steps.at(-1)?.status,'blocked')
})

test('Strict schemas preserve incomplete drafts yet reject duplicate identity, invalid encodings and excess work',()=>{
  const w=emptyWorld()
  w.nodes.push(makeNode('settlement@1/multiply','new'))
  assert.deepEqual(World.parse(w),w)
  assert.deepEqual(w.nodes[0].inputs,['',''])
  assert.equal(evaluateWorld(w).ok,false)
  assert.equal(evaluateWorld(w).steps.length,0)
  assert.equal(World.safeParse({...w,nodes:[...w.nodes,...w.nodes]}).success,false)
  assert.equal(World.safeParse({...w,nodes:[{...w.nodes[0],kind:'eval'}]}).success,false)
  assert.equal(World.safeParse({...w,nodes:[{...w.nodes[0],x:Infinity}]}).success,false)
  assert.equal(World.safeParse({...w,nodes:Array.from({length:65},(_,i)=>makeNode('settlement@1/money','item'+i))}).success,false)
  assert.equal(World.safeParse({...w,injected:true}).success,false)
  assert.equal(WorldTrace.safeParse({...evaluateWorld(w),ok:'yes'}).success,false)
  assert.equal(outputKind('settlement@1/offset'),'settlement@1/date')
  assert.equal(outputKind('settlement@1/multiply'),'settlement@1/money')
  assert.deepEqual(ports('settlement@1/gate').map(p=>p.kind),['settlement@1/money','settlement@1/date','settlement@1/decision'])
})

test('Execution uses only selected dependencies. Display placement, order and named links cannot create work',()=>{
  const w=sampleWorld()
  const original=structuredClone(w)
  const trace=evaluateWorld(w,['amount','price','amount'])
  assert.deepEqual(w,original)
  assert.equal(trace.ok,true)
  assert.deepEqual(trace.steps.map(s=>s.id).sort(),['amount','price','quantity'])
  w.nodes.reverse()
  for(const n of w.nodes){n.x=-n.y;n.y=2000}
  w.links=[{from:'amount',to:'price',verb:'compares'}]
  assert.deepEqual(evaluateWorld(w,['amount','price']),trace)
  assert.equal(evaluateWorld(w,[]).ok,false)
  assert.equal(evaluateWorld(w,['absent']).ok,false)
  assert.equal(evaluateWorld(w,['absent','due']).steps.at(-1)?.value,'2026-03-10')
  assert.deepEqual(evaluateWorld(w,['review']),evaluateWorld(original))
})

test('Whole cents are rounded once. Zero is a value, unknown is not. Missing units and mismatches stop the affected path',()=>{
  const w=sampleWorld()
  const q=node(w,'quantity'),p=node(w,'price')
  q.params.quantity='1.005';p.params.cents='1.00'
  assert.equal(step(w,'amount').value,'$1.01')
  q.params.quantity='0'
  assert.equal(step(w,'amount').value,'$0.00')
  q.params.quantity='10';p.params.cents='0'
  assert.equal(step(w,'amount').value,'$0.00')
  p.basis='unknown'
  assert.equal(step(w,'price').status,'unknown')
  assert.equal(step(w,'amount').status,'blocked')
  assert.equal(step(w,'due').status,'ok')
  p.basis='observed';p.params.unit='barrel'
  assert.match(step(w,'amount').detail,/unit/i)
  assert.equal(step(w,'review').status,'blocked')
  p.params.unit=''
  assert.notEqual(step(w,'price').status,'ok')
  p.params.unit=q.params.unit;p.params.cents='0.125'
  assert.notEqual(step(w,'price').status,'ok')
})

test('Calendar offsets count open UTC dates including a leap day and stop at missing or malformed coverage',()=>{
  const w=sampleWorld()
  const cal=node(w,'calendar'),start=node(w,'delivery'),due=node(w,'due')
  cal.params.through='2026-03-08';cal.params.closed=''
  assert.equal(step(w,'due').status,'blocked')
  assert.match(step(w,'due').detail,/coverage|2026-03-09/i)
  assert.equal(step(w,'amount').status,'ok')
  cal.params.through='2026-03-10'
  assert.equal(step(w,'due').value,'2026-03-09')
  cal.params.weekends='no'
  assert.equal(step(w,'due').value,'2026-03-07')
  start.params.date='2028-02-28';cal.params.from='2028-02-28';cal.params.through='2028-03-01'
  assert.equal(step(w,'due').value,'2028-02-29')
  due.params.days='2'
  assert.equal(step(w,'due').value,'2028-03-01')
  start.params.date='2028-02-30'
  assert.notEqual(step(w,'delivery').status,'ok')
  cal.params.closed='2028-02-31'
  assert.notEqual(step(w,'calendar').status,'ok')
})

test('Missing and incorrect ports, removed nodes and cycles leave independent branches inspectable',()=>{
  const w=sampleWorld()
  const amount=node(w,'amount')
  amount.inputs=['quantity','']
  assert.match(step(w,'amount').detail,/price/i)
  amount.inputs=['quantity','calendar']
  assert.equal(step(w,'amount').status,'blocked')
  assert.match(step(w,'amount').detail,/price/i)
  amount.inputs=['quantity','price']
  w.nodes=w.nodes.filter(n=>n.id!=='price')
  assert.match(step(w,'amount').detail,/price/i)
  amount.inputs=['quantity','review']
  assert.match(step(w,'amount').detail,/cycle/i)
  assert.match(step(w,'review').detail,/cycle/i)
  assert.equal(step(w,'due').value,'2026-03-10')
  assert.equal(evaluateWorld(w,['due']).ok,true)
  amount.inputs=['quantity','amount']
  assert.match(step(w,'amount').detail,/cycle/i)
  assert.doesNotMatch(step(w,'review').detail,/approved/i)
})

test('Approval is conditional on complete inputs and an explicit dated human response',()=>{
  const w=sampleWorld(),d=node(w,'decision')
  d.params.decision='pending'
  assert.equal(step(w,'review').status,'waiting')
  d.params.decision='refused'
  assert.equal(step(w,'review').status,'blocked')
  d.params.decision='approved';d.basis='unknown'
  assert.equal(step(w,'review').status,'blocked')
  d.basis='assumed';d.at=''
  assert.equal(step(w,'review').status,'blocked')
  d.at='2026-03-05'
  assert.equal(step(w,'review').status,'blocked')
  d.at='2026-03-09'
  assert.equal(step(w,'review').status,'ok')
  node(w,'calendar').basis='unknown'
  assert.equal(step(w,'review').status,'blocked')
  assert.doesNotMatch(step(w,'review').value,/approved/i)
})

test('Later evidence cannot justify an earlier result. Dated events respect dependencies and use no host clock',()=>{
  const w=sampleWorld(),price=node(w,'price'),amount=node(w,'amount')
  price.at='2026-03-08';amount.at='2026-03-07'
  assert.equal(step(w,'amount').status,'blocked')
  amount.at=''
  assert.equal(step(w,'amount').at,price.at)
  const {steps}=evaluateWorld(w)
  for(const [i,s] of steps.entries())for(const key of s.inputs)assert.ok(steps.slice(0,i).some(d=>d.id===key))
  assert.deepEqual(steps.map(s=>s.at),steps.map(s=>s.at).sort())
  price.source=''
  assert.notEqual(step(w,'price').status,'ok')
  price.source='Desk';price.claim=''
  assert.notEqual(step(w,'price').status,'ok')
})

test('A named subject can carry text and evidence without becoming a calculation',()=>{
  const w=sampleWorld()
  const record={...makeNode('measure@1/record','buyer','Buyer'),params:{text:'Harbour Gas'},basis:'observed' as const,
    claim:'Named buyer on the booking',source:'Signed booking'}
  const before=evaluateWorld(w)
  w.nodes.push(record)
  w.links.push({from:record.id,to:'delivery',verb:'received'})
  assert.deepEqual(evaluateWorld(w),before)
  assert.deepEqual(ports('measure@1/record'),[])
  assert.equal(evaluateWorld(w,[record.id]).steps[0].value,record.params.text)
  node(w,'amount').inputs=['buyer','price']
  assert.equal(step(w,'amount').status,'blocked')
})

test('An undated input leaves the calculation usable, but no peer, rule or response can supply its missing time',()=>{
  for(const id of ['price','quantity','delivery','calendar']){
    const w=sampleWorld()
    const branch=id==='price'||id==='quantity'?'amount':'due'
    node(w,id).at=''
    for(const explicit of ['','2026-03-06']){
      node(w,branch).at=explicit
      const result=step(w,branch)
      assert.equal(result.at,'',id)
      assert.equal(result.value,branch==='amount'?'$4,250.00':'2026-03-10')
      assert.equal(result.status,'ok')
      assert.equal(step(w,'review').status,'blocked')
      assert.equal(step(w,'review').at,'')
      assert.equal(evaluateWorld(w,['amount','due']).ok,true)
    }
  }
  const original=sampleWorld()
  assert.match(step(original,'review').detail,/assumed/i)
  assert.match(step(original,'review').detail,/simulat/i)
})

test('A rule can consume a previous result. An explicit amount can replace arithmetic without double execution',()=>{
  const w=sampleWorld()
  const follow={...node(w,'due'),id:'follow',inputs:['due','calendar']}
  const fixed={...makeNode('settlement@1/money','fixed','Agreed amount'),basis:'observed' as const,params:{cents:'18.67'},at:'2026-03-06',
    claim:'Commercial credit',source:'Signed adjustment'}
  w.nodes.push(follow,fixed)
  node(w,'review').inputs=['fixed','follow','decision']
  const trace=evaluateWorld(w)
  assert.equal(trace.ok,true)
  assert.equal(trace.steps.filter(s=>s.id==='calendar').length,1)
  assert.equal(trace.steps.some(s=>s.id==='amount'||s.id==='price'),false)
  assert.match(trace.steps.at(-1)!.detail,/\$18\.67 due 2026-03-11/)
  node(w,'due').inputs=['follow','calendar']
  assert.equal(step(w,'review').status,'blocked')
  assert.match(step(w,'follow').detail,/cycle/i)
  assert.equal(evaluateWorld(w,['fixed']).ok,true)
})
