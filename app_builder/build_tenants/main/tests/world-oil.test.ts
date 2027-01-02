// T-010 · Reprice the same physical sale and cash hedge on demand.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {World,bindingIssue,comparisonIssue,describe,evaluateWorld,exampleWorld,examples,kinds,makeNode,type WorldStep} from '../code/world.ts'
import {appDraft,revision} from '../code/world-storage.ts'

const node=(w:World,id:string)=>w.nodes.find(n=>n.id===id)!
function scenario(edits:Record<string,string>={}){
  const w=exampleWorld('oil')
  for(const [id,value] of Object.entries(edits)){
    const n=node(w,id)
    n.params['cents' in n.params?'cents':'value']=value
  }
  return w
}
const step=(w:World,id:string)=>evaluateWorld(w,[id]).steps.find(s=>s.id===id)!
function values(w:World){
  const trace=evaluateWorld(w)
  assert.deepEqual(trace.issues,[])
  return Object.fromEntries(trace.steps.map((s:WorldStep)=>[s.id,s.value]))
}

test('Construction supplies operations and units. Only the simulation supplies a shipment and its terms',()=>{
  const w=scenario()
  assert.match(w.purpose,/simulation/i)
  for(const kind of kinds().filter(k=>k.startsWith('oil@'))){
    const blank=makeNode(kind,'new')
    for(const [field,value] of Object.entries(blank.params))if(field!=='unit')assert.equal(value,'')
    assert.doesNotMatch(JSON.stringify(describe(kind)),/L42|D42|H42|North Quay|Shipment 42|80%|1,?000 bbl/i)
  }
  const other=scenario({limit:'60'})
  assert.equal(values(other).limit,'Review · 200 bbl over')
  assert.equal(values(scenario()).limit,'Within limit')
  const invalid=scenario({limit:'101'})
  assert.equal(step(invalid,'limit').status,'blocked')
  assert.equal(step(invalid,'pnl').value,'$15,897.00')
})

test('Accepting fewer barrels changes the invoice independently of production cost and contract exposure',()=>{
  const partial=values(scenario({accepted:'900'}))
  assert.equal(partial.physical,'$72,000.00')
  assert.equal(partial.cost,'$60,000.00')
  assert.equal(partial.open,'200 bbl')
  assert.equal(partial.pnl,'$7,897.00')
  const excess=scenario({accepted:'1001'})
  assert.equal(step(excess,'pnl').status,'blocked')
  assert.match(step(excess,'physical').detail,/accepted.*shipped/i)
  assert.equal(step(excess,'cost').value,'$60,000.00')
  assert.equal(step(excess,'hedge').value,'-$1,600.00')
  const gap=scenario()
  node(gap,'accepted').basis='unknown'
  assert.equal(step(gap,'pnl').status,'blocked')
  assert.equal(step(gap,'cost').value,'$60,000.00')
})

test('D42 and H42 share one index. Only the customer credit nets against the invoice',()=>{
  assert.ok(examples.some(s=>s.id==='oil'&&s.label==='Oil P&L'))
  const w=World.parse(scenario())
  const trace=evaluateWorld(w)
  assert.equal(trace.steps.filter(({id})=>id==='index').length,1)
  assert.ok(w.nodes.every(n=>n.basis==='assumed'&&n.source))
  assert.equal(node(w,'energy').kind,'energy@1/energy')
  assert.equal(node(w,'charge').inputs[0],'energy')
  const v=values(w)
  assert.equal(v.physical,'$80,000.00')
  assert.equal(v.hedge,'-$1,600.00')
  assert.equal(v.receivable,'$79,500.00')
  assert.equal(v.open,'200 bbl')
  assert.equal(v.cost,'$60,000.00')
  assert.equal(v.energy,'15 kWh')
  assert.equal(v.charge,'$3.00')
  assert.equal(v.pnl,'$15,897.00')
})

test('Forecast assumptions, the final credit and a changed market each have a separate effect',()=>{
  const plan=values(scenario({index:'74',credit:'0'}))
  assert.equal(plan.hedge,'$1,600.00')
  assert.equal(plan.pnl,'$15,597.00')
  assert.equal(values(scenario({credit:'0'})).pnl,'$16,397.00')
  assert.equal(values(scenario({index:'79'})).pnl,'$16,097.00')
  assert.equal(values(scenario({index:'78.01'})).pnl,'$15,899.00')
  const full=values(scenario({hedged:'1000'}))
  assert.equal(full.open,'0 bbl')
  assert.equal(full.pnl,values(scenario({hedged:'1000',index:'79'})).pnl)
  assert.equal(values(scenario({hedged:'0'})).open,'1000 bbl')
  assert.equal(values(scenario({freight:'20000'})).pnl,'-$2,103.00')
})

test('A change in firm volume flags cover separately from actual shipments and earnings',()=>{
  const limit=step(scenario({firm:'900'}),'limit')
  assert.equal(limit.value,'Review · 80 bbl over')
  assert.match(limit.detail,/720 bbl/)
  const review=values(scenario({firm:'900'}))
  assert.equal(review.open,'100 bbl')
  assert.equal(review.pnl,'$15,897.00')
  assert.equal(values(scenario({hedged:'1000'})).limit,'Review · 200 bbl over')
  assert.equal(values(scenario({shipped:'900',accepted:'900'})).limit,'Within limit')
  const gap=scenario()
  node(gap,'firm').basis='unknown'
  assert.equal(step(gap,'limit').status,'blocked')
  assert.equal(step(gap,'pnl').value,'$15,897.00')
})

test('Power changes the charge only. Round once to cents including the half-cent boundary',()=>{
  const reduced=values(scenario({power:'4'}))
  assert.equal(reduced.energy,'12 kWh')
  assert.equal(reduced.charge,'$2.40')
  assert.equal(reduced.pnl,'$15,897.60')
  assert.equal(reduced.receivable,'$79,500.00')
  assert.equal(values(scenario({power:'0.025',duration:'1'})).charge,'$0.01')
  assert.equal(values(scenario({power:'0.024999',duration:'1'})).charge,'$0.00')
})

test('A missing, unknown or mistyped input blocks only dependent results',()=>{
  const w=scenario()
  node(w,'index').basis='unknown'
  assert.equal(step(w,'physical').status,'blocked')
  assert.equal(step(w,'hedge').status,'blocked')
  assert.equal(step(w,'pnl').status,'blocked')
  assert.equal(step(w,'open').value,'200 bbl')
  assert.equal(step(w,'charge').value,'$3.00')
  const gap=scenario()
  gap.nodes=gap.nodes.filter(n=>n.id!=='duration')
  assert.equal(step(gap,'pnl').status,'blocked')
  assert.equal(step(gap,'receivable').value,'$79,500.00')
  const swap=scenario()
  const charge=node(swap,'charge')
  assert.ok(bindingIssue(charge,0,node(swap,'power')))
  charge.inputs[0]='power'
  assert.equal(step(swap,'pnl').status,'blocked')
  for(const [id,unit] of [['shipped','L'],['index','EUR/bbl'],['power','kWh']]){
    const wrong=scenario()
    node(wrong,id).params.unit=unit
    assert.equal(step(wrong,'pnl').status,'blocked')
  }
})

test('Refuse fractions of a price cent, invalid quantities, negative consumption and overflow',()=>{
  for(const edit of [{index:'78.001'},{index:'1e5'},{index:''},{hedged:'0.1'},{shipped:'-7'},
    {power:'-5'},{power:'9999999999999999'},{index:'900000000.00',shipped:'100000000',accepted:'100000000'}]){
    const w=scenario(edit)
    assert.equal(step(w,'pnl').status,'blocked',JSON.stringify(edit))
  }
})

test('A pinned application retains the same two results after a market revision',()=>{
  const first=scenario(),source=revision(first,null,{revisions:[],apps:[],issues:[]},'r1',1).entry
  if(source.kind!=='revision')assert.fail()
  const draft=appDraft(source,'Trial',['pnl','open'],'a',2).entry
  if(draft.kind!=='app')assert.fail()
  const edited=scenario({index:'79'})
  assert.equal(comparisonIssue(first,'pnl',edited,'pnl'),undefined)
  assert.ok(comparisonIssue(first,'open',edited,'pnl'))
  assert.equal(step(edited,'pnl').value,'$16,097.00')
  assert.notDeepEqual(draft.trace,evaluateWorld(edited,draft.outputs))
  assert.deepEqual(draft.trace,evaluateWorld(World.parse(JSON.parse(JSON.stringify(draft.source.world))),draft.outputs))
  assert.equal(step(draft.source.world,'pnl').value,'$15,897.00')
})
