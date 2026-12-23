import {test} from 'node:test'
import assert from 'node:assert/strict'
import raw from '../../../examples/self-evolution/challenge-project.json' with {type:'json'}
import {verifyWorkspace} from '../code/executive/project.ts'
import {begin,choices,update} from '../code/executive/trace/trace.ts'
import {point} from '../code/executive/sidecar/protocol.ts'
import {access,initial,reduce,type Memory,type Message,type Store} from '../code/executive/sidecar/memory.ts'

const project={workspace:await verifyWorkspace(raw),sha:'a'.repeat(64)}
const history=project.workspace.applications.find(h=>h.reviews[0].brief.id==='delivery-review')!
const start=begin(history.reviews.find(r=>r.id===history.current)!,history.step)
const choice=choices(start).find(c=>c.ref.item==='credit')!
const trace=update(start,{type:'visit',key:choice.key})
const visit={trace,display:{panel:'trail' as const,reading:true,scroll:68,focus:'canvas',expanded:false}}
const remember={type:'remember' as const,visit}
const key=project.workspace.id
const before=JSON.stringify(project)

function profile(){
  const data=new Map<string,string>()
  const store:Store={getItem:k=>data.get(k)??null,setItem:(k,v)=>{data.set(k,v)},removeItem:k=>{data.delete(k)}}
  function client(subject=project){
    let s:Memory=initial
    return (m:Message={type:'check'},target=store)=>{
      s=reduce(subject,s,m)
      const cmd=s.cmd
      if(cmd)s=reduce(subject,s,{type:'observed',cmd,result:access(target,key,cmd)})
      return s
    }
  }
  return {client,data,store}
}

test('T-025 · private replay binds file, application and visit and never writes on resume',()=>{
  const {client,data}=profile(),first=client()
  first()
  first(remember)
  const entry=data.get(key)!
  assert.ok(entry)
  assert.doesNotMatch(entry,/session|token|receipt|\bshare\b|"log"|"models":|"brief":/)
  const second=client()
  assert.equal(second().open,undefined)
  const restored=second({type:'resume'}).open!
  assert.deepEqual(point(restored.trace),point(trace))
  assert.deepEqual(restored.display,visit.display)
  assert.deepEqual([...data.values()],[entry])
  assert.equal(JSON.stringify(project),before)
  const other=client({...project,sha:'b'.repeat(64)})
  assert.match(other().problem!,/different/i)
  assert.equal(other({type:'resume'}).open,undefined)
  other(remember)
  assert.equal(data.get(key),entry)
  for(const broken of ['{',entry.replace('"trail"','"surprise"'),entry.replace(trace.id,'0'.repeat(64))]){
    data.set(key,broken)
    const damaged=client()
    assert.ok(damaged().problem)
    assert.equal(damaged({type:'resume'}).open,undefined)
    damaged(remember)
    assert.equal(data.get(key),broken)
    damaged({type:'forget'})
    damaged({type:'confirm'})
    assert.equal(data.size,0)
  }
})

test('T-025 · cancel and stale writer preserve the confirmed result, including removal',()=>{
  const {client,data}=profile(),a=client(),b=client()
  a()
  b()
  a(remember)
  const good=data.get(key)!
  assert.match(b(remember).notice!,/changed/i)
  assert.equal(data.get(key),good)
  a({type:'forget'})
  a({type:'cancel'})
  a({type:'confirm'})
  assert.equal(data.get(key),good)
  b({type:'check'})
  a({type:'forget'})
  a({type:'confirm'})
  assert.equal(data.size,0)
  assert.match(b(remember).notice!,/changed/i)
  assert.equal(data.size,0)
  assert.equal(b({type:'resume'}).open,undefined)
})

test('T-025 · refused, unconfirmed and recovered mutations require the actual storage observation',()=>{
  const {client,data,store}=profile(),a=client()
  a()
  a(remember)
  const good=data.get(key)!
  const modified={...remember,visit:{...visit,display:{...visit.display,scroll:44}}}
  const deny=()=>{throw Error('denied')}
  assert.match(a(modified,{...store,setItem:deny}).notice!,/failed/i)
  assert.equal(data.get(key),good)
  a({type:'forget'})
  assert.match(a({type:'confirm'},{...store,removeItem:deny}).notice!,/failed/i)
  assert.equal(data.get(key),good)
  let reads=0
  const uncertain=a(modified,{...store,getItem:k=>++reads>1?deny():store.getItem(k)})
  assert.match(uncertain.notice!,/unconfirmed/i)
  assert.equal(uncertain.raw,undefined)
  a(remember)
  assert.equal(a({type:'check'}).saved?.display.scroll,44)
  assert.equal(a(remember).saved?.display.scroll,68)
})
