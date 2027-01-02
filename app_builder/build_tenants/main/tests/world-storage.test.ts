import {test} from 'node:test'
import assert from 'node:assert/strict'
import {emptyWorld,sampleWorld,evaluateWorld} from '../code/world.ts'
import {append,appDraft,inspect,revision,worldKey,type LocalStore} from '../code/world-storage.ts'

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
  later.nodes.find(n=>n.id==='price')!.params.cents='4.40'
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
  world.nodes.find(n=>n.id==='price')!.params.unit='kg'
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

test('A legacy pinned quantity opens as a known model without rewriting either original record',()=>{
  const {store,data}=fixture()
  const quantity={id:'quantity',kind:'quantity',name:'Delivered gas',claim:'Gas received by the buyer.',
    source:'Delivery confirmation · G7',basis:'observed',at:'2026-03-06',inputs:[],x:130,y:74,text:'',
    quantity:1250,unit:'MMBtu',cents:0,date:'',from:'',through:'',closed:[],weekends:true,days:1,decision:'pending'}
  const world={id:'w',name:'Delivery',purpose:'Measure received gas',nodes:[quantity],links:[],outputs:['quantity']}
  const source={id:'a',kind:'revision',number:1,parent:null,saved:1,world}
  const trace={steps:[{id:'quantity',name:'Delivered gas',kind:'quantity',inputs:[],at:'2026-03-06',
    value:'1,250 MMBtu',detail:'Quantity. Observed · Gas received by the buyer. · Delivery confirmation · G7',status:'ok'}],issues:[],ok:true}
  const draft={id:'b',kind:'app',name:'First',saved:2,source,outputs:['quantity'],trace}
  data.set(worldKey+'a',JSON.stringify(source))
  data.set(worldKey+'b',JSON.stringify(draft))
  const before=[...data]
  const lib=inspect(store)
  assert.equal(lib.error,undefined)
  assert.equal(lib.revisions[0].world.nodes[0].kind,'settlement@1/quantity')
  assert.equal(lib.apps[0].trace.steps[0].value,'1,250 MMBtu')
  assert.deepEqual([...data],before)
})

test('Unknown models, damaged records and stale explanations isolate only the affected records',()=>{
  const {store,data}=fixture()
  for(const id of ['one','two','three']){
    const world=sampleWorld(id)
    append(revision(world,null,inspect(store),id,1),store)
    append(appDraft(inspect(store).revisions.find(r=>r.id===id)!,id+' report',['review'],'app-'+id,2),store)
  }
  data.set(worldKey+'damaged','truncated')
  const stale=JSON.parse(data.get(worldKey+'app-two')!)
  stale.trace.steps[0].detail='A different explanation'
  data.set(worldKey+'app-two',JSON.stringify(stale))
  const missing=JSON.parse(data.get(worldKey+'three')!)
  missing.world.nodes[0].kind='missing@99/unavailable'
  data.set(worldKey+'three',JSON.stringify(missing))
  const before=[...data]
  const result=inspect(store)
  assert.ok(result.error)
  assert.deepEqual(result.apps.map(a=>a.id),['app-one'])
  assert.deepEqual(result.revisions.map(r=>r.id).sort(),['one','two'])
  assert.deepEqual(result.issues.map(i=>i.id).sort(),['app-three','app-two','damaged','three'])
  assert.deepEqual([...data],before)
})

test('Changed addresses, stale numbers and changed source snapshots refuse append without overwriting history',()=>{
  const {store,data}=fixture()
  const world=sampleWorld()
  append(revision(world,null,inspect(store),'v1',1),store)
  const state=inspect(store),base=state.revisions[0]
  const saved=data.get(worldKey+'v1')!
  const draft=appDraft(base,'Pinned',['review'],'pin',3)
  const next=revision(world,base,state,'v2',2)
  const stale=revision(world,base,state,'another',4)
  append(next,store)
  assert.equal(append(stale,store).status,'not_effected')
  assert.equal(data.size,2)
  data.set(worldKey+'v1',saved.replace('Gas delivery G7','Different source'))
  assert.equal(append(draft,store).status,'not_effected')
  data.delete(worldKey+'v1')
  data.set(worldKey+'moved',saved)
  const moved=inspect(store)
  assert.equal(moved.revisions.length,0)
  assert.deepEqual(moved.issues.map(i=>i.id).sort(),['moved','v2'])
  assert.equal(append(draft,store).status,'not_effected')
  assert.equal(data.size,2)
})

test('A truncated readback is uncertain and leaves the original revision readable',()=>{
  const {store,data}=fixture()
  const world=sampleWorld()
  append(revision(world,null,inspect(store),'base',1),store)
  const records=inspect(store)
  const next=revision(world,records.revisions[0],records,'next',2)
  const saved=data.get(worldKey+'base')
  store.setItem=(k,v)=>{data.set(k,v.slice(0,-3))}
  assert.equal(append(next,store).status,'completion_unknown')
  assert.equal(data.get(worldKey+'base'),saved)
  assert.deepEqual(inspect(store).revisions.map(r=>r.id),['base'])
  assert.equal(append(next,store).status,'not_effected')
})

test('A draft with a changed outcome, source or storage address has no replay authority',()=>{
  const {store,data}=fixture()
  const world=sampleWorld('safe')
  append(revision(world,null,inspect(store),'first',1),store)
  const base=inspect(store).revisions[0]
  const request=appDraft(base,'Verified',['review'],'verified',2)
  append(request,store)
  const original=data.get(worldKey+'verified')!
  const stale=JSON.parse(original)
  stale.id='stale'
  stale.trace.steps[0].value='Different value'
  data.set(worldKey+'stale',JSON.stringify(stale))
  const changed=JSON.parse(original)
  changed.id='changed'
  changed.source.world.name='Unrelated source'
  data.set(worldKey+'changed',JSON.stringify(changed))
  data.set(worldKey+'relocated',original)
  const before=[...data]
  const lib=inspect(store)
  assert.deepEqual(lib.apps.map(d=>d.id),['verified'])
  assert.deepEqual(lib.issues.map(i=>i.id).sort(),['changed','relocated','stale'])
  assert.equal(append(appDraft(base,'Extra',['review'],'next',3),store).status,'not_effected')
  assert.deepEqual([...data],before)
})
