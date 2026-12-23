import assert from 'node:assert/strict'
import {test} from 'node:test'
import raw from '../../../examples/self-evolution/challenge-project.json' with {type:'json'}
import {verifyWorkspace} from '../code/executive/project.ts'
import {begin,choices,openPlace,savePlace,update,type Trace} from '../code/executive/trace/trace.ts'
import {Command,initial,point,transition,type Message} from '../code/executive/sidecar/protocol.ts'

const project=await verifyWorkspace(raw)
function open(id:string){
  const h=project.applications.find(h=>h.reviews[0].brief.id===id)!
  return begin(h.reviews.find(r=>r.id===h.current)!,h.step)
}
function go(t:Trace,item:string,queue=false){
  const c=choices(t).find(c=>c.ref.item===item)!
  return update(t,{type:queue?'append':'visit',key:c.key,fromFocus:'private-control'})
}
const meeting=go(open('self-evolution'),'meeting')
const a=go(go(meeting,'layers'),'batch')
const b=go(go(meeting,'jump'),'batch')
const selected=()=>point(a)!

test('T-024 · projection keeps the exact incoming edge across Back, replay and queue',()=>{
  const left=selected(),right=point(b)!
  assert.deepEqual(left.ref,right.ref)
  assert.equal(left.via?.title,'Follow the layers')
  assert.equal(right.via?.title,'Go straight there')
  assert.notEqual(left.via?.key,right.via?.key)
  assert.equal(JSON.stringify(left).includes('private-control'),false)
  const again=update(go(a,'layers'),{type:'back'})
  assert.deepEqual(point(openPlace(a.review,a.step,savePlace(again))),left)
  assert.deepEqual(point(update(again,{type:'seek',cursor:a.cursor})),left)
  const queue=go(go(open('delivery-review'),'credit',true),'batch',true)
  const first=update(queue,{type:'next'}),second=update(first,{type:'next'})
  assert.equal(point(first)?.title,'Agree a credit')
  assert.equal(point(second)?.via?.title,'Review adjustments')
  assert.equal(point(update(second,{type:'back'}))?.title,'Agree a credit')
})

test('T-024 · replay the actual commands, including stale, repeated and interrupted observations',()=>{
  const id='255622b5-47b4-44b4-a275-98f7c6a86dd0',request='c04de187-480b-419d-ab8a-4d0a188c00cc'
  const share:Message={type:'share',id,point:selected()}
  const confirm:Message={type:'confirm',id,request}
  const answer:Message={type:'observe',id,index:0,show:false}
  const show:Message={...answer,show:true}
  function replay(events:Message[]){
    let state=initial
    const commands=[]
    for(const event of events){
      const result=transition(state,event)
      state=result.state
      if(result.command)commands.push(Command.parse(result.command))
    }
    return {state,commands}
  }
  const logs:Message[]=[share,{type:'shared',id},answer,confirm,{type:'follow'},show,{type:'back'},show]
  const result=replay(logs)
  assert.deepEqual(result,replay(logs))
  assert.deepEqual(result.commands,[
    {type:'share',seq:1,id,point:selected()},{type:'ack',id,request},{type:'follow',id}])
  assert.equal(result.state.active?.phase,'returned')
  assert.deepEqual(replay([share,{...answer,index:1000}]),replay([share]))
  for(const stop of ['withdraw','disconnect','lost'] as const){
    const before=replay([share,{type:stop}])
    assert.deepEqual(replay([share,{type:stop},answer,confirm,show,{type:'follow'}]),before)
    assert.equal(before.state.active,undefined)
    assert.deepEqual(before.commands.slice(1),stop==='lost'?[]:
      stop==='disconnect'?[{type:'disconnect'}]:[{type:'withdraw',seq:2}])
  }
  const next:Message={...share,id:'2945bb86-361e-40ab-bf03-5bef8e5d284e',point:point(b)!}
  const renewed:Message[]=[share,{type:'withdraw'},next]
  assert.deepEqual(replay([...renewed,show,confirm]),replay(renewed))
  assert.equal(replay([...renewed,show]).state.active?.phase,'waiting')
})
