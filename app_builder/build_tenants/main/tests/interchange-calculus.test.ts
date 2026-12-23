import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {study,walk,subjects,compare} from './sidecar-study.mjs'
import {compress,expand,match,replay} from '../code/executive/sidecar/calculus.ts'

test('The PoC compresses across subjects, expands exactly and retains the five different outcomes',async()=>{
  const inputs=await subjects()
  const runs=await Promise.all(inputs.flatMap(s=>['show','follow','withdraw','loss','refused'].map(f=>walk(s,f))))
  const compact=compress(runs)
  assert.equal(compact.forms.length,5)
  assert.equal(compact.cases.length,25)
  assert.deepEqual(expand(compact),runs)
  assert.ok(JSON.stringify(compact).length<JSON.stringify(runs).length)
  for(const r of runs){
    assert.deepEqual(replay(r.steps.map(s=>s.message)),r.steps)
    assert.equal(match(r).unmatched.length,0)
  }
  // These are the same item through two different links. A key-only
  // compression would conflate the answers.
  assert.deepEqual(inputs[2].point.ref,inputs[3].point.ref)
  assert.notDeepEqual(inputs[2].point.via,inputs[3].point.via)
  assert.equal(compact.cases[10].form,compact.cases[15].form)
  assert.notDeepEqual(compact.cases[10].points,compact.cases[15].points)
})

test('Counterexamples preserve mismatches even when the visible outcome is identical',async()=>{
  const subject=(await subjects())[0]
  const run=await walk(subject,'show')
  const changed=structuredClone(run)
  changed.steps.find(s=>s.command?.type==='ack').command.request=crypto.randomUUID()
  assert.deepEqual(changed.steps.at(-1).state,run.steps.at(-1).state)
  assert.ok(match(changed).unmatched.includes('replay'))
  assert.equal(compress([run,changed]).forms.length,2)
  const early=structuredClone(run)
  early.steps.splice(early.steps.findIndex(s=>s.message.type==='back'),1)
  assert.ok(match(early).unmatched.includes('return'))
  const local=await walk(subject,'follow')
  const confused={...local,outcome:'show'}
  assert.equal(compress([local,confused]).forms.length,1)
  const patterns=(await study()).models[1]
  assert.ok(compare([run],patterns).find(p=>p.id==='update').matched)
  patterns.items[0].summary='A different rule under the same name'
  assert.ok(compare([run],patterns).every(p=>!p.matched))
  assert.ok(match(confused).unmatched.includes('consent'))
})

test('The inspectable calculus project and comparison come from the current PoC and pinned patterns',async()=>{
  const expected=await study()
  for(const [name,value] of Object.entries(expected)){
    const file=new URL('../../../examples/sidecar-calculus/'+name+'.json',import.meta.url)
    assert.deepEqual(JSON.parse(readFileSync(file,'utf8')),value,name)
  }
})

test('Project binding changes with membership or identity, never with a private view or its history',async()=>{
  const {fingerprint,investigation}=await import('../code/executive/sidecar/investigation.ts')
  const {project,models}=await study()
  const hash=await fingerprint(project,models)
  assert.ok(hash)
  const visited={...project,view:{...project.view,query:'private'},kept:[],trail:[]}
  assert.equal(await fingerprint(visited,models),hash)
  assert.notEqual(await fingerprint({...project,id:'another'},models),hash)
  assert.notEqual(await fingerprint({...project,members:project.members.slice(0,1)},models),hash)
  assert.equal(await fingerprint(project,models.slice(0,1)),null)
  assert.equal(investigation(visited,models)?.via,null)
  assert.equal(investigation(project,models)?.via?.title,'Show me')
})
