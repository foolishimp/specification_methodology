import assert from 'node:assert/strict'
import {test} from 'node:test'
import raw from '../../../examples/self-evolution/challenge-project.json' with {type:'json'}
import {verifyWorkspace} from '../code/executive/project.ts'
import {begin,choices,openPlace,savePlace,update,type Trace} from '../code/executive/trace/trace.ts'
import {Command,initial,point,transition,type Message} from '../code/executive/sidecar/protocol.ts'
import {launch,type Desk,type Verified} from '../code/executive/sidecar/launcher.ts'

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

// Test the replay values independently of the private profile adapter.
test('T-025 · two saved visits recover independent cameras and Back targets without editing the project',()=>{
  const before=JSON.stringify(project)
  const oil=open('delivery-review')
  for(const [first,second] of [[a,b],[go(oil,'credit'),go(oil,'batch')]]){
    const visits=[first,second].map((t,i)=>update(t,{type:'view',patch:{zoom:i===0?1.2:0.8}}))
    const places=visits.map(t=>savePlace(t))
    for(const i of [1,0]){
      const t=visits[i]
      const recovered=openPlace(t.review,t.step,places[i])
      assert.equal(recovered.project.view.zoom,i===0?1.2:0.8)
      assert.deepEqual(point(recovered),point(t))
      const back=update(recovered,{type:'back'})
      assert.equal(back.error,null)
      assert.deepEqual(back.project.view.selection,point(t)!.via!.origin)
    }
  }
  assert.equal(JSON.stringify(project),before)
})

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
  const reread=replay([...logs,{type:'revisit'}])
  assert.equal(reread.state.active?.phase,'viewing')
  assert.deepEqual(reread.commands,result.commands)
  assert.deepEqual(replay([...logs,{type:'revisit'},{type:'back'},show]),result)
  assert.deepEqual(replay([share,{type:'revisit'}]),replay([share]))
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

test('T-024 · project choice and return bind each result to one explicit action',()=>{
  const source={kind:'file' as const,file:new File(['test'],'model.json')}
  const checked:Verified={source,workspace:project,sha:'a'.repeat(64)}
  const initial:Desk={key:'b'.repeat(64)}
  const reading=launch(initial,{type:'open',source}).state
  assert.deepEqual(reading.job,{kind:'read',source})
  const result={type:'verified' as const,job:reading.job!,project:checked}
  const pairing=launch(reading,result).state
  assert.deepEqual(pairing.job,{kind:'pair',key:initial.key,project:checked})
  assert.deepEqual(launch(pairing,result),{state:pairing})
  const failed=launch(pairing,{type:'failure',job:pairing.job!,reason:'expired'}).state
  assert.equal(failed.key,undefined)
  assert.equal(failed.candidate,checked)
  const opened=launch(failed,{type:'accept'})
  assert.deepEqual(opened.session,{})
  assert.equal(opened.state.current,checked)
  const managing=launch(opened.state,{type:'manage'}).state
  const next=launch(managing,{type:'open',source}).state
  const preview=launch(next,{...result,job:next.job!,project:{...checked,sha:'c'.repeat(64)}})
  assert.equal(preview.session,undefined)
  assert.equal(preview.state.current,checked)
  assert.deepEqual(launch(preview.state,{type:'cancel'}).state,opened.state)
  const closed=launch(managing,{type:'close'})
  assert.deepEqual(closed.session,{})
  assert.equal(closed.state.current,undefined)
  const reopen=launch(closed.state,{type:'reopen'}).state
  const changed=launch(reopen,{...result,job:reopen.job!,project:{...checked,sha:'d'.repeat(64)}})
  assert.match(changed.state.error,/changed/)
  assert.equal(changed.state.current,undefined)
  assert.equal(changed.session,undefined)
  assert.equal(launch(changed.state,{type:'forget'}).state.recent,closed.state.recent)
  const previewForget=launch(changed.state,{type:'requestForget'}).state
  assert.equal(launch(previewForget,{type:'cancel'}).state.recent,closed.state.recent)
  assert.equal(launch(previewForget,{type:'forget'}).state.recent,undefined)
})
