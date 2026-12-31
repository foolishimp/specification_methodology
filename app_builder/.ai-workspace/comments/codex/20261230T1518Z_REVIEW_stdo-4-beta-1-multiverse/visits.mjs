// Exercise a receiving adapter in memory. It reads only the retained fixture.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const app=resolve(process.argv[2])
const load=path=>JSON.parse(readFileSync(resolve(app,path)))
const moduleAt=file=>import(pathToFileURL(resolve(app,'build_tenants/main/code/projects',file)))
const {Project,update,problem}=await moduleAt('state.ts')
const {Model}=await moduleAt('model.ts')
const {Portable,preview,publication,overview,visit}=await moduleAt('views.ts')
const cases=JSON.parse(readFileSync(new URL('results.json',import.meta.url)))
const source=Project.parse(load('.ai-workspace/work/T-051/results/before.json'))
const original=structuredClone(source)
const shared=Portable.parse(load('.ai-workspace/work/T-051/results/shared.json'))
const models=load('specification/proposals/formal-induction/project/models.json').map(m=>Model.parse(m))
const back=p=>{
  const result=update(p,models,{type:'back'})
  assert.ok(!result.error)
  return Project.parse(result.project)
}
const first=back(back(source))
const second=source
assert.equal(first.view.layer,'map')
assert.equal(second.view.layer,'list')
const loadable=[first,second].map(p=>Project.parse(JSON.parse(JSON.stringify(p))))
const target=cases.mapping.target
const answer=cases.receiver.positive
const native=JSON.parse(readFileSync(new URL('observe-draft.json',import.meta.url))).payload.observations[1].value
const pinned=load('specification/proposals/formal-induction/evidence/requests.json')[0]
assert.deepEqual(pinned.rows,native.rows)
const changed=structuredClone(native)
changed.rows.push({event:'P.in',kind:'producer',producer:'R@3'})
function digest(x){
  const names=new Set()
  JSON.stringify(x,(k,v)=>{names.add(k);return v})
  return createHash('sha256').update(JSON.stringify(x,[...names].sort())).digest('hex')
}
assert.equal(digest(native),cases.control_subjects.original)
assert.equal(digest(changed),cases.control_subjects.resubmitted)
assert.deepEqual(answer.occurrence,target)
assert.equal(answer.occurrence.event,'P.in')
assert.deepEqual(answer.disclosedProducers,[])
// Withheld drafts are never promoted. The positive case stipulates the
// exact test-only mapping and source already pinned by review.py.
function receive(selection,measured,fixture){
  if (!fixture || digest(fixture)!==cases.control_subjects.original || measured?.map!=='matched' || measured?.rows!=='matched')
    return {status:'unresolved'}
  assert.deepEqual(selection,cases.mapping.source)
  const result={status:'observed',occurrence:fixture.occurrence,
    disclosedProducers:fixture.rows.filter(row=>row.kind==='producer' && row.event===target.event).map(row=>row.producer)}
  return structuredClone(result)
}
const gap={status:'unresolved'}
for(const key of ['mapped','no-register','withdrawn','other-reader','missing','changed','self-consistent-substitution']){
  const fields=cases[key].fields
  const fixture=key==='missing'?null:['changed','self-consistent-substitution'].includes(key)?changed:native
  const text=receive(shared.views[0].selection,fields,fixture)
  assert.deepEqual(text,key==='mapped'?answer:gap)
  for(const p of loadable){
    assert.ok(!problem(p,models,p.view.selection))
    assert.deepEqual(receive(p.view.selection,fields,fixture),text)
    assert.deepEqual(receive(p.view.selection,fields,false),gap)
  }
}
assert.deepEqual(receive(shared.views[0].selection,undefined,false),gap)
const destinations=loadable.map(p=>back(p).view.selection.item)
assert.deepEqual(destinations,['wrong','binding'])
assert.deepEqual(publication(second,[preview(second,shared.views[0].name)]),shared)
const recipient=overview(shared)
assert.deepEqual(back(visit(recipient,shared.views[0],recipient.view.focus)),recipient)
assert.deepEqual(source,original)
assert.deepEqual(loadable,[first,second])
console.log('Two Projects view states and text matched in 7 controlled cases. Back returned to',...destinations)
console.log('Shared view reconstructed without the private trail. Recipient returned to own overview.')
