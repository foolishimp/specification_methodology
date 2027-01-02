import {createHash} from 'node:crypto'
import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {assemble,duplicate,encode,decode,revise,run,unwire} from './candidate/machine.ts'
import {expand} from './candidate/expand.ts'
import {fresh,step,read} from './workspace.mjs'
import {harbour} from './examples.mjs'
import {exampleWorld,evaluateWorld} from '../../code/world.ts'
import {canvas} from '../../design/living/canvas.mjs'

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
// Compare outcomes to both earlier cuts. Keep each cut's source record intact.
const originalRecord=JSON.parse(await bytes('./comparison.json'))
const editorFile=await bytes('./comparison-editor.json')
const livingFile=await bytes('./comparison-living.json')
const {sources:editor,...recorded}=JSON.parse(editorFile)
const living=JSON.parse(livingFile)
assert.equal(living.editor,hash(editorFile))
assert.equal(living.canvas,hash(canvas()))
const {sources:previous,...expected}=originalRecord
for(const [name,pin] of Object.entries(previous))if(name!=='workspace.mjs')assert.equal(editor[name],pin)
const actual={
  examples:Object.fromEntries(project.library.map(m=>[m.id,hash(JSON.stringify(m.world))])),
  naive:naive.issues,baseline:base,unbound:result(separate),bound:result(mounted),changedCopy:result(trial),
  energy,charge,positions:sequence,trace:mounted.trace.steps.map(({id,kind,inputs,value,status})=>({id,kind,inputs,value,status}))
}
assert.deepEqual(actual,expected)
assert.deepEqual(actual,recorded)
const files=new Set([...Object.keys(editor),...Object.keys(living.sources),'examples.mjs',
  '../../code/projects/starters/files.mjs','../../code/projects/starters/bundle.mjs',
  '../../code/world-models/installed.mjs','../../../../examples/worlds.json',
  '../../../../examples/starters.json','../../../../examples/oil-power/inputs.json'])
const sources=Object.fromEntries(await Promise.all([...files].map(async f=>[f,hash(await bytes(f))])))
let prior='living',digest=hash(livingFile)
for(const name of ['independent','zoom','tuning','drill','arrange','position','detail','shift','zones']){
  const recorded=await bytes('./comparison-'+name+'.json')
  assert.equal(JSON.parse(recorded)[prior],digest)
  prior=name
  digest=hash(recorded)
}
const comparison={[prior]:digest,sources}
const file=new URL('./comparison-recursive.json',import.meta.url)
if(process.argv.includes('--record'))await writeFile(file,JSON.stringify(comparison,null,2)+'\n',{flag:'wx'})
assert.deepEqual(comparison,JSON.parse(await readFile(file,'utf8')))
console.log('Compared',base,result(separate),result(mounted),result(trial),'using',actual.trace.length,'recorded steps')
