// Usage: node g7.mjs APP_BUILDER LEAN_JSON
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join,resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const code=resolve(process.argv[2],'build_tenants/main/code')
const { baseline }=await import(pathToFileURL(join(code,'contracts.ts')))
const { simulate,quantity }=await import(pathToFileURL(join(code,'trade.ts')))
assert.equal(quantity,1250)
const lean=JSON.parse(readFileSync(process.argv[3]))
const cases=[
  [{},340,10,425000,'oooo'],
  [{cutoff:'16:10'},360,10,450000,'oooo'],
  [{price:'missing'},null,10,null,'obob'],
  [{price:'barrel'},null,10,null,'obob'],
  [{monday:'unknown'},340,null,425000,'oobb'],
  [{price:'missing',monday:'unknown'},null,null,null,'obbb']
]
const order=['delivery','fixing','calendar','amount']
assert.equal(lean.length,9)
for (const [i,[patch,price,day,amount,status]] of cases.entries()){
  const r=simulate({...baseline,...patch},'amount')
  assert.equal(r.due,day===null?null:'Tue, 10 Mar')
  assert.equal(r.ready,status==='oooo')
  if (price!==null)assert.match(r.quotation,/\/ MMBtu$/)
  const answers={price:r.cents,day:r.due===null?null:10,amount:r.amount,
    trace:r.steps.map(x=>x.key+' '+x.status),stopped:false}
  const expected={price,day,amount,stopped:false,
    trace:order.map((k,n)=>k+(status[n]==='o'?' ok':' blocked'))}
  assert.deepEqual(answers,expected)
  assert.deepEqual(lean[i],expected)
}
for(const [i,prefix] of [[6,1],[7,1],[8,2]]){
  assert.deepEqual(lean[i].trace,lean[0].trace.slice(0,prefix))
  assert.equal(lean[i].stopped,true)
  assert.equal(lean[i].amount,null)
}
console.log("Six fixed-order amount cases matched host, table and Lean. Three malformed orders stopped in Lean only.")
