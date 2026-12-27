import {createHash} from 'node:crypto'
import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {assemble,duplicate,encode,decode,revise,run,unwire} from './candidate/machine.ts'
import {expand} from './candidate/expand.ts'
import {fresh,harbour,step,read} from './workspace.mjs'
import {exampleWorld,evaluateWorld} from '../../code/world.ts'

const bytes=file=>readFile(new URL(file,import.meta.url))
const hash=value=>createHash('sha256').update(value).digest('hex')
const result=r=>r.trace.steps.find(s=>s.kind==='oil@1/pnl').value
const baseline=exampleWorld('oil')
const power=exampleWorld('energy')
const naive=evaluateWorld({...power,nodes:[...power.nodes,...power.nodes]})
assert.equal(naive.ok,false)
const project=harbour()
const original=project.apps[0]
const unbound=unwire(original,'port','charge',0)
const separate=run(unbound)
const mounted=run(original)
const replica=duplicate(original,'second','Second terminal',800,0)
const trial=run(revise(replica,replica.units[0].id,'power','value','15'))
const base=evaluateWorld(baseline).steps.find(s=>s.id==='pnl').value
assert.equal(result(separate),base)
assert.equal(result(mounted),'$15,894.00')
assert.equal(result(trial),'$15,891.00')
assert.deepEqual(run(original),mounted)
const energy=mounted.graph.address.wind.energy
const charge=mounted.graph.address.port.charge
assert.deepEqual(mounted.graph.world.nodes.find(n=>n.id===charge).inputs,[energy])
assert.equal(expand(original).length,mounted.trace.steps.length)
const replay=decode(encode({...project,runs:[mounted]}))
assert.deepEqual(assemble(replay.apps[0]),mounted.graph)
const sequence=['systems','timeline','world']
let session=step(fresh(replay),{type:'seek',index:2})
for (const view of sequence) {
  session=step(session,{type:'view',view})
  assert.equal(read(session).record,replay.runs[0])
  assert.equal(read(session).event.id,energy)
}
const files=['candidate/machine.ts','candidate/camera.ts','candidate/expand.ts','workspace.mjs','../../code/world-core.ts',
  '../../code/world.ts','../../code/world-models/index.ts','../../code/world-models/measures.ts',
  '../../code/world-models/production.ts','../../code/world-models/oil.ts','../../code/world-models/settlement.ts']
const data={
  sources:Object.fromEntries(await Promise.all(files.map(async f=>[f,hash(await bytes(f))]))),
  examples:Object.fromEntries(project.library.map(m=>[m.id,hash(JSON.stringify(m.world))])),
  naive:naive.issues,baseline:base,unbound:result(separate),bound:result(mounted),changedCopy:result(trial),
  energy,charge,positions:sequence,trace:mounted.trace.steps.map(({id,kind,inputs,value,status})=>({id,kind,inputs,value,status}))
}
const file=new URL('./comparison.json',import.meta.url)
if(process.argv.includes('--record'))await writeFile(file,JSON.stringify(data,null,2)+'\n',{flag:'wx'})
assert.deepEqual(data,JSON.parse(await readFile(file,'utf8')))
console.log('Compared',base,result(separate),result(mounted),result(trial),'using',data.trace.length,'recorded steps')
