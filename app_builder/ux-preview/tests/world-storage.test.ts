import {test} from 'node:test'
import assert from 'node:assert/strict'
import {emptyWorld,sampleWorld,evaluateWorld} from '../src/world.ts'
import {append,appDraft,inspect,revision,worldKey,type LocalStore} from '../src/world-storage.ts'

function fixture(){
  const data=new Map<string,string>()
  const store:LocalStore={
    get length(){return data.size},
    key:i=>[...data.keys()][i]??null,
    getItem:k=>data.get(k)??null,
    setItem:(k,v)=>{data.set(k,v)}
  }
  return {data,store}
}

test('Incomplete local work survives restart. A later revision keeps its source and rejects a stale append',()=>{
  const {store,data}=fixture()
  const first=revision(emptyWorld('w'),null,inspect(store),'rev1',1)
  assert.equal(append(first,store).status,'completed')
  const saved=inspect(store)
  assert.equal(saved.revisions[0].world.nodes.length,0)
  const next=revision(sampleWorld('w'),saved.revisions[0],saved,'rev2',2)
  assert.equal(append(next,store).status,'completed')
  assert.equal(inspect(store).revisions[0].parent,'rev1')
  assert.equal(append(next,store).status,'not_effected')
  assert.equal(data.size,2)
})

test('A pinned application retains the original closure, shared inputs and outputs even after a source revision',()=>{
  const {store}=fixture()
  const world=sampleWorld('w')
  world.outputs=['amount','due']
  append(revision(world,null,inspect(store),'a',1),store)
  const saved=inspect(store),source=saved.revisions[0]
  assert.throws(()=>appDraft(source,'Missing',['review'],'bad',2))
  assert.throws(()=>appDraft(source,'Empty',[],'bad',2))
  const draft=appDraft(source,'Settlement',['amount','due'],'app',2)
  assert.equal(append(draft,store).status,'completed')
  const later=structuredClone(world)
  later.nodes.find(n=>n.id==='price')!.cents+=100
  assert.equal(append(revision(later,source,inspect(store),'b',3),store).status,'completed')
  const app=inspect(store).apps[0]
  assert.equal(app.source.id,'a')
  assert.deepEqual(app.trace,evaluateWorld(world,app.outputs))
  assert.notDeepEqual(app.trace,evaluateWorld(later,app.outputs))
  assert.equal(app.trace.steps.filter(step=>step.id==='delivery').length,1)
})

test('Unreadable records, changed parents, quota denial and ambiguous readback keep previous bytes',()=>{
  const {store,data}=fixture()
  const base=revision(sampleWorld(),null,inspect(store),'base',1)
  append(base,store)
  const state=inspect(store)
  const next=revision({...state.revisions[0].world,name:'Edited'},state.revisions[0],state,'next',2)
  const key=worldKey+'base',raw=data.get(key)!
  data.set(key,'invalid')
  assert.ok(inspect(store).error)
  assert.equal(append(next,store).status,'not_effected')
  assert.equal(data.get(key),'invalid')
  data.set(key,raw)
  const refused={...store,setItem:()=>{throw Error('quota')}}
  assert.equal(append(next,refused).status,'not_effected')
  const unreadable={...store,setItem:(k:string,v:string)=>{store.setItem(k,v);unreadable.getItem=()=>{throw Error('read')}}}
  assert.equal(append(next,unreadable).status,'completion_unknown')
  assert.equal(data.get(key),raw)
  assert.equal(inspect(store).revisions.length,2)
})

test('A blocked input names its consumer and the original preview wording remains readable',()=>{
  const {store,data}=fixture()
  const world=sampleWorld()
  world.nodes.find(n=>n.id==='price')!.unit='kg'
  append(revision(world,null,inspect(store),'base',1),store)
  append(appDraft(inspect(store).revisions[0],'Test',['review'],'draft',2),store)
  const raw=data.get(worldKey+'draft')!
  assert.match(raw,/Payment review requires Amount \(blocked\)/)
  const legacy=raw.replaceAll('Payment review requires Amount','Amount depends on Amount')
  data.set(worldKey+'draft',legacy)
  assert.equal(inspect(store).apps.length,1)
  assert.equal(data.get(worldKey+'draft'),legacy)
  data.set(worldKey+'draft',legacy.replace('Amount depends on Amount','Unsupported explanation'))
  assert.ok(inspect(store).error)
})
