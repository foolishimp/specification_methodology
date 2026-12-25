import {test} from 'node:test'
import assert from 'node:assert/strict'
import raw from '../../../examples/self-evolution/challenge-project.json' with {type:'json'}
import {verifyWorkspace} from '../code/executive/project.ts'
import {begin,choices,incoming,update,type Trace,type Visit} from '../code/executive/trace/trace.ts'
import {access,type Store} from '../code/executive/sidecar/memory.ts'
import {addBookmark,readBookmarks,openBookmark,removeBookmark,bookKey,
  appearanceKey,plainBackground} from '../code/executive/sidecar/bookmarks.ts'

const project={workspace:await verifyWorkspace(raw),sha:'a'.repeat(64)}
const h=project.workspace.applications.find(a=>a.reviews[0].brief.id==='self-evolution')!
const review=h.reviews.find(r=>r.id===h.current)!
function follow(t:Trace,title:string){
  return update(t,{type:'visit',key:choices(t).find(c=>c.title===title)!.key})
}
function path(via:string,zoom:number):Visit{
  let t=begin(review,h.step)
  for(const title of ['One record, two origins',via,'Ledger proposal'])t=follow(t,title)
  return {trace:update(t,{type:'view',patch:{zoom}}),display:{panel:'trail',reading:true,
    expanded:false,scroll:46,focus:'canvas'}}
}
const first=path('Follow the layers',1.2),second=path('Go straight there',.8)
const one=addBookmark(project,null,'  Layers ',first)
const two=addBookmark(project,one.value,'Direct',second)
const list=two.value
const key=bookKey(project)
const before=JSON.stringify(project)

test('T-025 · two bookmarks at one item retain different links, cameras and reader positions',()=>{
  assert.deepEqual(readBookmarks(project,list),['Layers','Direct'])
  for(const [name,source] of [['Layers',first],['Direct',second]] as const){
    const opened=openBookmark(project,list,name)
    assert.deepEqual(opened.display,source.display)
    assert.deepEqual(incoming(opened.trace),incoming(source.trace))
    assert.deepEqual(opened.trace.project,source.trace.project)
  }
  assert.doesNotMatch(list,/"token"|"evidence"|"receipt"|"models"|"log"|conversation/)
  assert.throws(()=>addBookmark(project,list,'Direct',first),/name/)
  for(const name of [' ', 'abc\ndef', 'x'.repeat(65)])assert.throws(()=>addBookmark(project,list,name,first))
  assert.throws(()=>openBookmark(project,list,'absent'))
  assert.equal(JSON.stringify(project),before)
})

test('T-025 · identity checked before listing, one damaged bookmark leaves its neighbour usable',()=>{
  const changed={...project,sha:'b'.repeat(64)}
  const sameTitle={...project,workspace:{...project.workspace,id:'other'}}
  assert.equal(key,bookKey(changed))
  assert.notEqual(key,bookKey(sameTitle))
  for(const other of [changed,sameTitle]){
    assert.throws(()=>readBookmarks(other,list))
    assert.throws(()=>openBookmark(other,list,'Layers'))
    assert.throws(()=>removeBookmark(other,list,'Layers'))
    assert.throws(()=>addBookmark(other,list,'New',first))
  }
  assert.throws(()=>readBookmarks(project,'{'))
  const broken=JSON.parse(list)
  broken.entries[0].place='unreadable'
  const data=JSON.stringify(broken)
  assert.throws(()=>openBookmark(project,data,'Layers'))
  assert.deepEqual(openBookmark(project,data,'Direct').trace.project,second.trace.project)
  const removed=removeBookmark(project,data,'Layers')
  assert.equal(removed.type,'remember')
  if(removed.type!=='remember')throw Error()
  assert.deepEqual(readBookmarks(project,removed.value),['Direct'])
  assert.deepEqual(removeBookmark(project,removed.value,'Direct'),{type:'forget',expected:removed.value})
})

test('T-025 · stale writes, denial and lost replies preserve the other local records',()=>{
  const resume='multiverse.private-trace/1:'+project.workspace.id
  const data=new Map([[resume,'my place'],[appearanceKey,plainBackground],[key,list]])
  const store:Store={getItem:k=>data.get(k)??null,setItem:(k,v)=>{data.set(k,v)},removeItem:k=>{data.delete(k)}}
  const remove=removeBookmark(project,list,'Layers')
  assert.equal(access({...store,setItem(){throw Error()}},key,remove).status,'failed')
  assert.equal(data.get(key),list)
  assert.equal(access({...store,setItem(k,v){data.set(k,v);throw Error()}},key,remove).status,'ok')
  const sole=data.get(key)!
  assert.equal(access(store,key,addBookmark(project,list,'Stale',first)).status,'changed')
  assert.equal(access(store,key,{type:'resume',expected:list}).status,'changed')
  assert.deepEqual(readBookmarks(project,sole),['Direct'])
  let n=0
  assert.equal(access({...store,getItem(k){if(n++)throw Error();return data.get(k)??null}},
    key,removeBookmark(project,sole,'Direct')).status,'unknown')
  assert.deepEqual(access(store,key,{type:'check'}),{status:'ok',raw:null})
  assert.equal(data.get(appearanceKey),plainBackground)
  assert.equal(data.get(resume),'my place')
})
