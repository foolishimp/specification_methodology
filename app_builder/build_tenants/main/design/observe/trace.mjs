import {inputs,roles} from './project.mjs'
import {makeOwner,lines} from './reader.mjs'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
const [stage,folder]=process.argv.slice(2)
if(!['begin','resume','revoke'].includes(stage)||!folder)throw Error('Use begin, resume or revoke with a private scratch directory')
const f=inputs(),owner=makeOwner(f),results=[]
for(const role of roles){
  const file=join(folder,role+'.json')
  owner.grant(role,role==='first'||(role==='second'&&stage!=='revoke'))
  const client=owner.connect(role)
  const address=stage==='begin'?client.move(client.initial,'inspect'):JSON.parse(readFileSync(file))
  if(stage==='begin')writeFileSync(file,JSON.stringify(address),{flag:'wx',mode:0o600})
  const result=await client.read(address)
  assert.equal(result.status,role==='guest'||(role==='second'&&stage==='revoke')?'withheld':'supported')
  const finding=client.move(address,'back'),origin=client.move(finding,'back')
  assert.deepEqual((await client.read(finding)).place,(await client.read(client.initial)).place)
  const restored=await client.read(origin)
  assert.equal(restored.place.selection?.item??null,({first:'wrong',second:'binding',guest:null})[role])
  assert.deepEqual(client.share(),JSON.parse(f.shared))
  results.push({role,answer:lines(result),back:restored.place.selection?.item??'overview'})
}
if(stage!=='revoke')assert.deepEqual(results[0].answer,results[1].answer)
console.log(JSON.stringify(results,null,2))
