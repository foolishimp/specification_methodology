// Compare both host observations to the menu computed by Lean from the
// disclosed rows. Lean never executes the old or the new implementation.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const dir=resolve(process.argv[2])
const read=name=>JSON.parse(readFileSync(dir+'/'+name+'.json'))
const rows=read('cases'), req=read('requests'), observed=read('actual'), lean=read('lean')
assert.deepEqual(observed,lean)
assert.equal(rows.length,67)
assert.equal(req.length,72)
assert.equal(lean.length,72)
const difference=[],edges=new Set()
for(const [i,r] of rows.entries()){
  const q=req[i],answer=lean[i]
  assert.deepEqual([r.role,r.at,r.id],[q.current.scope.role,q.current.scope.position,q.place.selected])
  assert.deepEqual(q.disclosed,q.current.scope)
  assert.ok(answer.targets.length<=1)
  const target=answer.targets[0]??null
  if(target)edges.add(r.id+' -> '+target)
  if(target!==r.previous||r.priorBack!==r.id)difference.push(i+1)
  assert.deepEqual([r.moved,r.selected,r.returned],[!!target,target??r.id,r.id])
}
assert.equal(difference.length,32)
assert.deepEqual([...edges],['start -> R@3'])
const negative=lean.slice(rows.length).map((a,i)=>{
  const q=req[rows.length+i]
  assert.deepEqual([a.moved,a.selected,a.returned],[false,q.place.selected,q.place.selected])
  return {row:rows.length+i+1,changed:Object.keys(q.current).filter(k=>JSON.stringify(q.current[k])!==JSON.stringify(q.offered[k])),
    eventChanged:q.place.selected!==q.offeredEvent,available:q.available,targets:a.targets}
})
const result={comparison:'Rows numbered from one. Both versions compared to the Lean menu for the same disclosed relations.',
  edges:[...edges],selections:rows.length,earlierDifferences:difference,laterDifferences:[],extraRefusals:negative}
writeFileSync(dir+'/comparison.json',JSON.stringify(result,null,2)+'\n')
