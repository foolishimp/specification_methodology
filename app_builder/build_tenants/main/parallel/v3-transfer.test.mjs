import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {findItem,findModel} from '../code/projects/model.ts'
import {start,update,project} from '../code/simulation/delivery/run.ts'
import {transfers,minute,load} from './v3/transfer.mjs'
import {fixture,compile,traverse} from './v3/owner.mjs'
import {ask,read,canonical,accept,diagnose} from './v3/reader.mjs'
import {examples,verify,operations,invoke} from './v3/check.mjs'
import {isolated} from './v3/isolate.mjs'

function follow({publications},path){
  return path.map((ref,i)=>{
    const model=findModel(publications,ref)
    const item=findItem(publications,ref)
    if(!item)return {gap:ref,owner:model?.owner??'project'}
    if(i+1<path.length){
      const edges=model.links.filter(l=>l.from===item.id && canonical(l.to)===canonical(path[i+1]))
      assert.equal(edges.length,1,'ambiguous or absent path')
    }
    return item
  })
}
const ref=(model,item,revision='2')=>({model,revision,item})

test('static STDO evidence and Builder procedure are inspectable without events or invented compliance',()=>{
  const [method,builder]=transfers().slice(0,2).map(q=>read(q).answer)
  assert.equal(method.confirmed,null)
  assert.ok(!('facts' in method))
  const [obligation,,,gap]=follow(method,['work-authority','coordination','assessment','completion']
    .map(item=>ref('stdo-method',item)))
  assert.ok(obligation.evidence.some(e=>e.source.includes('v3.3.5/standards/TICKETS.md')))
  assert.equal(gap.basis,'unknown')
  const route=follow(builder,[ref('builder','require'),ref('builder-computation','check'),ref('stdo-computation','response')])
  assert.ok(route.every(i=>i.evidence.length))
  assert.equal(route.at(-1).kind,'Result')
  const [original,branch]=transfers().slice(3,5).map(q=>read(q).answer)
  assert.equal(original.facts.at(-1).kind,'withheld')
  assert.equal(branch.facts.at(-1).kind,'accepted')
  assert.equal(branch.facts.at(-1).source,original.facts.at(-1).source)
  assert.throws(()=>accept(transfers()[3],read(transfers()[4])))
})

test('Multiverse recovery follows the exact absent pin and leaves a saved visit and peer intact',()=>{
  const saved=load('project-recovery','project'),before=canonical(saved)
  const q=transfers()[2]
  const peer=read(q)
  const small=structuredClone(q)
  small.history.publications=small.history.publications.filter(p=>p.id!=='recovery')
  const path=saved.trail.slice(-2).map(visit=>visit.selection)
  assert.deepEqual(follow(read(small).answer,path).at(-1),{gap:path.at(-1),owner:'project'})
  assert.ok(findModel(peer.answer.publications,saved.members[1]))
  const recovered=follow(read(q).answer,[...path,ref('recovery','gap','1'),ref('recovery','restore','1')])
  assert.equal(recovered.at(-1).id,'restore')
  assert.equal(canonical(saved),before)
  assert.deepEqual(read(q),peer)
})

test('Shipment 42 agrees with the existing player for both accounts at all five stops',()=>{
  const questions=transfers().slice(5)
  assert.equal(questions.length,10)
  questions.forEach((q,i)=>{
    const role=q.question.role
    const state=update(update(start(),{type:'role',name:role}),{type:'seek',at:Math.floor(i/2)})
    const expected=project(state)
    const {facts,confirmed}=read(q).answer
    assert.equal(confirmed.through,minute(expected.now))
    assert.deepEqual(facts.map(({kind,at,known})=>[kind,at,known]),
      expected.events.map(({kind,time,known})=>[kind,minute(time),minute(known)]))
  })
  const late=structuredClone(questions[6])
  late.question.effective=minute('17:55')
  assert.deepEqual(read(late).answer.facts.map(f=>f.id),['finish'])
  late.question.known=minute('18:00')
  assert.deepEqual(read(late).answer.facts,[])
})

test('one shared call costs once, two executions cost twice, paths and preferences stay distinct',()=>{
  const x=examples()[0]
  const before=canonical(x.publications)
  const second=structuredClone(x.application)
  second.calls.push({...second.calls[0],id:'valuation-2'})
  second.references[1].call='valuation-2'
  assert.equal(compile({...x,application:second}).costMinutes,2*x.plan.costMinutes)
  const weights={id:'preferences@2',latency:20,cost:80}
  assert.deepEqual(compile({...x,application:{...x.application,weights}}),{...x.plan,weights})
  assert.deepEqual(traverse(x.publications,'R@3',['producer','owner']),['R@3','valuation@3','desk@1'])
  assert.throws(()=>traverse(x.publications,'D@1',['part']),/ambiguous/)
  assert.equal(canonical(x.publications),before)
  const [hard,wait]=examples()
  assert.notEqual(hard.question.trial,wait.question.trial)
  assert.throws(()=>accept(hard,wait.reply))
  assert.equal(hard.plan.costMinutes,wait.plan.costMinutes)
})

test('the restricted reader has identical bytes for a successful and a blocked packet',()=>{
  const [blocked,early]=[examples()[0],examples()[10]]
  const answer=x=>{
    // Counterfactual replacement behind the same public trial key.
    const history={...x.history,trial:'comparison'}
    return read(ask(history,'observer',1352)).answer
  }
  const a=answer(blocked),b=answer(early)
  assert.equal(canonical(a),canonical(b))
  const scene=answer=>invoke('visualisation',{answer,diagnosis:diagnose(answer),
    nextVisit:{...blocked.nextVisit,question:answer.question,focus:'P.in'}})
  assert.equal(canonical(scene(a)),canonical(scene(b)))
  assert.doesNotMatch(canonical(scene(a)),/R\.in|packet|publish|blocked|ready|seal|count/)
  const query=ask(blocked.history,'controller',1352,{position:'latest'})
  const current=read(query)
  assert.equal(accept(query,current).answer.confirmed.through,1360)
  const stale=structuredClone(current)
  stale.answer.confirmed.through=1320
  assert.throws(()=>accept(query,stale))
})

test('two standalone inspection adapters load without peers, UI or test oracle and keep the same consumer',async t=>{
  const root=mkdtempSync(join(tmpdir(),'mv-provider-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const dir=join(root,'code/simulation/continuous/models')
  mkdirSync(dir,{recursive:true})
  const input={format:fixture.format,publications:[fixture.publications[0]],application:null,inputs:null}
  const expected=operations.models(input)
  for(const implementation of [
    'export const compile=({format,publications})=>({format,plan:{publications}})',
    'export async function compile(x){return {format:x.format,plan:{publications:structuredClone(x.publications)}}}'
  ]){
    writeFileSync(join(dir,'index.ts'),implementation)
    await isolated(['models'],{models:{operation:'compile'}},async adapters=>{
      const result=await adapters.models(input)
      assert.deepEqual(result,expected)
      assert.equal(traverse(result.plan.publications,'R@3',['producer','owner']).at(-1),'desk@1')
      await assert.rejects(verify(adapters),/models/)
    },root)
  }
})

test('the harness checks valid substitutions, input immutability and version refusal',async()=>{
  await verify({...operations,models:async input=>structuredClone(operations.models(input))})
  await assert.rejects(verify({models:i=>{
    const result=operations.models(i)
    i.publications.pop()
    return result
  }}),/mutated/)
  for(const name in operations){
    assert.throws(()=>operations[name]({format:'unsupported'}),/format/)
  }
})

test('a second calendar and clock name do not select a trade by accident',()=>{
  const q=structuredClone(transfers()[8])
  const expected=read(q).answer.facts
  q.history.calendar={id:'terminal-day@2',unit:'local-minute'}
  q.history.clocks.inbox='local-minute'
  q.history.rule='transfer@7'
  assert.deepEqual(read(q).answer.facts,expected)
})

test('static inspection identifies a missing target without implying its realisation',()=>{
  const q=structuredClone(transfers()[0])
  const subject='stdo-method@2/absent'
  const missing=ask({...q.history,subject},'record',null)
  const {answer}=read(missing)
  assert.deepEqual(answer.gap,{subject,owner:'STDO'})
  assert.deepEqual(answer.publications,[])
})
