import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Plan,baseline} from '../../code/contracts.ts'
import {simulate,evaluate,quantity,money} from '../../code/trade.ts'
import {sampleWorld,evaluateWorld} from '../../code/world.ts'

const [consumer,out]=process.argv.slice(2)
const digest=data=>createHash('sha256').update(data).digest('hex')
assert.equal(digest(readFileSync(join(consumer,'../SHA256SUMS'))),
  'c2bce2ce9ef12b40206dbbdd4c816c52776a4426082060a6b71125cedf1d9c45')
for(const row of readFileSync(new URL('INPUTS.sha256',import.meta.url),'utf8').trim().split('\n')){
  const [hash,file]=row.split('  ')
  assert.equal(digest(readFileSync(new URL(file,import.meta.url))),hash,file)
}
assert.equal(quantity,1250)
const order=['delivery','fixing','calendar','amount']
const requests=[],expected=[]
const units='USD cents'

// An independent table of the eligible publication IDs for this fixed contract.
// Prices per barrel are not converted. The calendar-A decision is independent.
const prices={
  '16:00':{A:[340,null,null,null,null],B:[null,null,null,null,null]},
  '16:10':{A:[360,360,null,null,null],B:[360,360,null,null,null]}
}
const sources=['history','missing','barrel','unbound','cycle']
function oracle(plan){
  const cents=prices[plan.cutoff][plan.fixing][sources.indexOf(plan.price)]
  const due=plan.monday==='covered'?'Tue, 10 Mar':null
  const amount=cents===null?null:Number(1250n*BigInt(cents))
  const gap=cents!==null?null:({barrel:'unit',cycle:'cycle',unbound:'disconnected'}[plan.price]??'late')
  const ok=[true,cents!==null,due!==null,amount!==null&&due!==null]
  return {trace:order.map((k,i)=>k+(ok[i]?' ok':' blocked')),gap,cents,due,amount,units,work:4,stop:null,commands:[]}
}

function adapt(plan){
  assert.equal(plan.calendar,'A')
  const result=simulate(plan,'amount')
  const stack=evaluate(plan)
  assert.deepEqual(stack.steps.slice(0,4),result.steps)
  const {cents,due,amount,steps}=result
  const gap=result.gap===''?null:[[/^No price input/,'disconnected'],[/^Cycle detected/,'cycle'],
    [/^USD per barrel/,'unit'],[/^No price known/,'late']].find(([re])=>re.test(result.gap))?.[1]
  assert.notEqual(gap,undefined)
  assert.equal(steps[0].value,'1,250 MMBtu')
  assert.equal(money(1),'$0.01')
  assert.equal(steps[3].value,money(amount))
  // The native return has no command field. Check its complete field list.
  // No observation of internal calls or physical work is claimed.
  assert.deepEqual(Object.keys(result).sort(),['amount','cents','due','gap','quotation','ready','selected','source','steps'])
  if(cents!==null)assert.match(result.quotation,/\/ MMBtu$/)
  assert.equal(result.ready,amount!==null&&due!==null)
  return {trace:steps.map(s=>s.key+' '+s.status),gap,cents,due,amount,units,work:steps.length,stop:null,commands:[]}
}

// A malformed order is not accepted by the native fixed-order API. This
// adapter verifies only the completed logical prefix of a recorded amount
// trace. It does not claim to have interrupted the native implementation.
function prefix(log,n,stop){
  return {trace:log.trace.slice(0,n),gap:n>=2?log.gap:null,cents:n>=2?log.cents:null,due:n>=3?log.due:null,
    amount:n>=4?log.amount:null,units,work:n,stop,commands:[]}
}
const patterns=[
  {order:['delivery','calendar','fixing','amount'],n:1,stop:'order'},
  {order:['delivery','delivery','fixing','calendar','amount'],n:1,stop:'order'},
  {order:['delivery','fixing','amount'],n:2,stop:'order'},
  {order:['delivery','fixing','calendar'],n:3,stop:'incomplete'},
  {order:[...order,'amount'],n:4,stop:'order'},
  {order,n:1,stop:'interrupted',failAfter:1},
  {order,n:0,stop:'withheld',grant:false}
]
const ledger=[]
for(const cutoff of ['16:00','16:10'])for(const fixing of ['A','B'])
for(const price of sources)for(const monday of ['covered','unknown']){
  const plan=Plan.parse({...baseline,cutoff,fixing,price,monday})
  const host=adapt(plan)
  assert.deepEqual(host,oracle(plan))
  const q={cutoff,fixing,price,monday,order,failAfter:null,grant:true}
  requests.push(q);expected.push(host)
  ledger.push({cutoff,fixing,price,monday,host})
  for(const variant of patterns){
    const {n,stop,...trial}=variant
    requests.push({...q,...trial})
    expected.push(prefix(host,n,stop))
  }
}
const data=join(out,'amount-queries.json')
assert.equal(new Set(requests.map(x=>JSON.stringify(x))).size,320)
writeFileSync(data,JSON.stringify(requests))
const lean=fileURLToPath(new URL('./Amount.lean',import.meta.url))
const replay=()=>JSON.parse(execFileSync('lake',['env','lean','-DwarningAsError=true','--run',lean,data],{cwd:consumer}))
const result=replay()
assert.deepEqual(result,expected)
assert.deepEqual(replay(),result)
const selected=ledger.find(x=>x.host.amount===425000).host
// Same amount, missing date or a malformed suffix cannot qualify as equal work.
assert.ok(expected.some(x=>x.amount===selected.amount&&x.due===null&&x.stop===null))
assert.ok(expected.some(x=>x.amount===selected.amount&&x.stop==='order'))
const world=sampleWorld()
const item=(t,id)=>t.steps.find(s=>s.id===id)
const canvas=evaluateWorld(world)
assert.equal(item(canvas,'amount').value,simulate(baseline,'amount').steps[3].value)
assert.equal(item(canvas,'due').value,'2026-03-10')
const fork=structuredClone(world)
fork.nodes.find(x=>x.id==='price').params.unit='barrel'
const mismatch=evaluateWorld(fork)
assert.equal(item(mismatch,'amount').status,'blocked')
assert.deepEqual(item(mismatch,'due'),item(canvas,'due'))
assert.deepEqual(evaluateWorld(world),canvas)
writeFileSync(join(out,'amount-results.json'),JSON.stringify(ledger,null,2)+'\n')
console.log(ledger.length,'native calculations matched the table, stack projection and Lean')
console.log(patterns.length*ledger.length,'prefix controls matched. Full replay identical. Native return shape has no command field.')
console.log('Canvas at the common point ·',item(canvas,'amount').value,item(canvas,'due').value,'· incompatible units block only the amount branch and its dependants')
