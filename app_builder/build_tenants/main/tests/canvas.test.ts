import { test } from 'node:test'
import assert from 'node:assert/strict'
import { baseline, pinFor } from '../code/contracts.ts'
import { bound, events, reached, targets, type CanvasMsg, type Target } from '../code/canvas.ts'
import { entityIds } from '../code/explore.ts'
import { initial, update, type State, type Msg } from '../code/state.ts'
import { evaluate, simulate } from '../code/trade.ts'

// Recorder accepts only transient UI effects. A read, save or Builder handoff fails the test.
function study(origin:State=initial()){
  let state=origin
  const send=(msg:Msg)=>{
    const [next,commands]=update(state,msg)
    for(const cmd of commands)assert.ok(['focus','canvasTimer','canvasStop'].includes(cmd.kind))
    state=next
    return commands
  }
  const compose=(name:string)=>{
    send({type:'canvasComposer',open:true})
    send({type:'canvasName',name})
    return send({type:'canvasCompose'})
  }
  send({type:'canvas'})
  return {send,compose,s:()=>state,c:()=>state.canvas!}
}

test('Explorer supplies a unique context, assumptions and selection, never the independent working plan',()=>{
  let origin=initial(true)
  for(const m of [{type:'explore'},{type:'explorePin',id:'buyer'},{type:'exploreSelect',id:'fixing'},
    {type:'explorePlan',patch:{calendar:'B',cutoff:'16:10'}}] as const)origin=update(origin,m)[0]
  const before=structuredClone(origin)
  const {send,c,s}=study(origin)
  assert.deepEqual(c().ids,['buyer','fixing'])
  assert.equal(c().selected,'fixing')
  assert.equal(c().plan.cutoff,'16:10')
  assert.equal(c().target,'amount')
  send({type:'canvasExpand',id:'fixing'})
  send({type:'canvasAdd',id:'buyer'})
  assert.ok(c().ids.includes('hub'))
  assert.equal(c().ids.length,new Set(c().ids).size)
  send({type:'canvasPlan',patch:{calendar:'A'}})
  assert.deepEqual(send({type:'canvasExit'}),[{kind:'focus',target:'canvas-open'}])
  assert.deepEqual(s(),before)
})

test('The selected result executes only its dependencies, with one shared confirmation',()=>{
  const branches:Record<Target,string[]>={
    delivery:['delivery'],fixing:['delivery','fixing'],calendar:['delivery','calendar'],
    amount:['delivery','fixing','calendar','amount'],review:['delivery','fixing','calendar','amount','compute','lock','review']
  }
  const {send,c}=study()
  for(const target of targets){
    send({type:'canvasTarget',target})
    const reads=new Set<string>()
    const plan=new Proxy(baseline,{get(p,k){reads.add(String(k));return Reflect.get(p,k)}})
    const steps=simulate(plan,target).steps
    assert.deepEqual(steps.map(s=>s.key),branches[target])
    assert.equal(reads.has('cutoff'),branches[target].includes('fixing'))
    assert.equal(reads.has('monday'),branches[target].includes('calendar'))
    assert.equal(reads.has('workers'),target==='review')
    assert.equal(reads.has('review'),target==='review')
    const scope=bound(c())
    assert.deepEqual(scope.steps,steps)
    assert.deepEqual(scope.pins,steps.map(s=>pinFor(baseline,s.key)))
    assert.ok(scope.edges.every(r=>scope.required.includes(r.from)&&scope.required.includes(r.to)))
    assert.equal(scope.required.filter(id=>id==='delivery').length,1)
  }
  assert.deepEqual(bound(c()).steps,evaluate(baseline).steps)
  const blocked={...baseline,monday:'unknown' as const,get workers():number{throw Error('Unreached capacity estimate')}}
  assert.equal(simulate(blocked,'review').steps.at(-1)?.key,'amount')
})

test('Missing cards stop playback and composition until the author adds the required context',()=>{
  const {send,c}=study()
  assert.deepEqual(c().ids,entityIds)
  send({type:'canvasClear'})
  send({type:'canvasAdd',id:'calendar'})
  send({type:'canvasTarget',target:'calendar'})
  assert.deepEqual(bound(c()).missing,['buyer','delivery'])
  assert.deepEqual(events(c()),[])
  assert.deepEqual(send({type:'canvasPlay'}),[])
  assert.deepEqual(send({type:'canvasComposer',open:true}),[])
  assert.equal(c().compose,false)
  send({type:'canvasRequired'})
  assert.deepEqual(c().ids,['buyer','delivery','calendar'])
  assert.equal(bound(c()).valid,true)
  send({type:'canvasNext'})
  send({type:'canvasRemove',id:'delivery'})
  assert.equal(c().cursor,0)
  assert.deepEqual(bound(c()).missing,['delivery'])
  send({type:'canvasAll'})
  assert.deepEqual(c().ids,entityIds)
})

test('Event dates and results appear only when reached. Waiting has no recorded decision time',()=>{
  const {send,c}=study()
  send({type:'canvasTarget',target:'review'})
  assert.ok(events(c()).every(e=>!e.time))
  assert.equal(reached(c(),'delivery'),undefined)
  send({type:'canvasNext'})
  assert.equal(events(c())[0].time,'15:30 UTC')
  assert.equal(reached(c(),'fixing'),undefined)
  send({type:'canvasNext'})
  assert.equal(events(c())[1].time,'15:55 UTC')
  assert.equal(reached(c(),'fixing')?.value,'$3.40 / MMBtu')
  send({type:'canvasSeek',cursor:7})
  assert.equal(events(c())[6].time,'16:25 UTC')
  send({type:'canvasBack'})
  assert.equal(events(c())[6].time,undefined)
  assert.equal(reached(c(),'review'),undefined)
  send({type:'canvasPlan',patch:{cutoff:'16:10',calendar:'B',review:'away'}})
  assert.equal(c().cursor,0)
  send({type:'canvasSeek',cursor:7})
  assert.deepEqual(events(c()).filter(e=>e.time).map(e=>e.time),['15:30 UTC','16:05 UTC'])
  assert.equal(reached(c(),'review')?.status,'waiting')
  assert.equal(reached(c(),'calendar')?.value,'Mon, 9 Mar')
  send({type:'canvasPlan',patch:{monday:'unknown'}})
  assert.equal(bound(c()).pins.length,7)
  assert.equal(bound(c()).steps.length,4)
  send({type:'canvasSeek',cursor:4})
  assert.equal(reached(c(),'amount')?.value,'$4,500.00')
  assert.equal(reached(c(),'amount')?.status,'blocked')
  assert.equal(reached(c(),'review'),undefined)
})

test('Layout never changes a trace. Playback tokens expire after a tick, pause, edit, reset and exit',()=>{
  const {send,c,s}=study()
  const start=structuredClone(c())
  send({type:'canvasLayer',layer:'simulation'})
  const play=send({type:'canvasPlay'})
  assert.deepEqual(play,[{kind:'canvasTimer',token:1,delay:900}])
  send({type:'canvasTick',token:1})
  send({type:'canvasTick',token:1})
  assert.equal(c().cursor,1)
  send({type:'canvasMove',id:'amount',pos:{x:2300,y:-2000}})
  send({type:'canvasViewport',pan:{x:-31,y:40},zoom:1.3})
  send({type:'canvasFit'})
  assert.ok(c().zoom<1)
  assert.equal(c().pan.x,720)
  assert.equal(c().cursor,1)
  assert.equal(c().playing,true)
  assert.deepEqual(bound(c()),bound(start))
  send({type:'canvasLayout'})
  assert.deepEqual(c().poses,start.poses)
  assert.deepEqual(send({type:'canvasPause'}),[{kind:'canvasStop'}])
  send({type:'canvasTick',token:2})
  assert.equal(c().cursor,1)
  for(const message of [{type:'canvasPlan',patch:{cutoff:'16:10'}},{type:'canvasTarget',target:'calendar'},
    {type:'canvasRemove',id:'hub'},{type:'canvasReset'},{type:'canvasExit'}] as const){
    send({type:'canvasPlay'})
    const token=s().canvasToken!
    assert.equal(send(message)[0]?.kind,'canvasStop')
    if(!s().canvas)send({type:'canvas'})
    send({type:'canvasPlay'})
    send({type:'canvasTick',token})
    assert.equal(c().cursor,0)
    send({type:'canvasPause'})
  }
  send({type:'canvasSeek',cursor:3})
  send({type:'canvasPlay'})
  send({type:'canvasTick',token:s().canvasToken!})
  assert.equal(c().cursor,4)
  assert.equal(c().playing,false)
  send({type:'canvasPlay'})
  assert.equal(c().cursor,0)
})

test('Invalid messages, background commands and empty names cannot escape the canvas',()=>{
  const {send,s,c}=study(initial(true))
  const prior=structuredClone(s())
  for(const m of [{type:'canvasTarget',target:'buyer'},{type:'canvasLayer',layer:'invalid'},
    {type:'canvasPlan',patch:{price:'missing'}},{type:'canvasPlan',patch:{review:'lost'}},
    {type:'canvasViewport',zoom:NaN,pan:{x:0,y:0}},{type:'canvasMove',id:'buyer',pos:{x:1,y:Infinity}},
    {type:'canvasSelect',id:'G7'},{type:'canvasSeek',cursor:1.1},{type:'canvasSeek',cursor:5},
    {type:'canvasComposer',open:'true'}])send(m as CanvasMsg)
  for(const m of ['run','save','start','inspectTicket','confirmTicket','exploreExit','builder','stack'] as const)send({type:m})
  assert.deepEqual(s(),prior)
  send({type:'canvasComposer',open:true})
  send({type:'canvasName',name:'  '})
  send({type:'canvasCompose'})
  send({type:'canvasPlay'})
  assert.equal(c().playing,false)
  assert.equal(c().compose,true)
  assert.equal(s().compositions,undefined)
})

test('A session draft captures the authored view. Reopening makes a copy and keeps the run and ticket separate',()=>{
  const origin=initial(true)
  const {send,c,s,compose}=study(origin)
  send({type:'canvasTarget',target:'calendar'})
  send({type:'canvasPlan',patch:{calendar:'B'}})
  send({type:'canvasSelect',id:'calendar'})
  send({type:'canvasMove',id:'calendar',pos:{x:125,y:-40}})
  send({type:'canvasViewport',pan:{x:113,y:-15},zoom:2})
  send({type:'canvasLayer',layer:'simulation'})
  send({type:'canvasNext'})
  assert.deepEqual(compose('  Monday  '),[{kind:'focus',target:'composition-1'}])
  assert.equal(s().page,'builder')
  assert.equal(s().canvas,undefined)
  assert.deepEqual(s().library,origin.library)
  assert.deepEqual(s().handoff,origin.handoff)
  assert.deepEqual(s().plan,origin.plan)
  const stored=structuredClone(s().compositions![0])
  assert.equal(stored.name,'Monday')
  assert.deepEqual(stored.pins,[{key:'delivery',rev:'A'},{key:'calendar',rev:'B'}])
  assert.deepEqual(stored.steps.map(step=>step.key),['delivery','calendar'])
  send({type:'canvasReopen',id:1})
  assert.deepEqual(c(),stored.canvas)
  assert.notEqual(c().poses,s().compositions![0].canvas.poses)
  send({type:'canvasLayout'})
  send({type:'canvasPlan',patch:{calendar:'A'}})
  compose('Tuesday')
  assert.deepEqual(s().compositions![1],stored)
  assert.equal(s().compositions![0].canvas.plan.calendar,'A')
  assert.equal(initial().compositions,undefined)
})

test('Only a compatible price and date combine. Sources remain exact while their combined payable is editable',()=>{
  const {send,c,s,compose}=study()
  send({type:'canvasTarget',target:'fixing'})
  send({type:'canvasPlan',patch:{cutoff:'16:10',calendar:'A'}})
  compose('Corrected price')
  send({type:'canvas'})
  send({type:'canvasTarget',target:'calendar'})
  send({type:'canvasPlan',patch:{calendar:'B'}})
  compose('Monday')
  const sources=structuredClone(s().compositions!)
  for(const [fixing,calendar] of [[2,1],[1,1],[1,99]]){
    send({type:'canvasPair',fixing,calendar})
    assert.ok(s().compositionError)
    assert.equal(s().canvas,undefined)
  }
  const pair={type:'canvasPair',fixing:1,calendar:2} as const
  const damaged=structuredClone(s())
  damaged.compositions![0].pins[0].rev='B'
  assert.equal(update(damaged,pair)[0].canvas,undefined)
  send(pair)
  assert.equal(c().target,'amount')
  assert.deepEqual(c().sources,{fixing:1,calendar:2})
  assert.equal(c().plan.cutoff,'16:10')
  assert.equal(c().plan.calendar,'B')
  assert.deepEqual(bound(c()).steps.map(step=>step.value),['1,250 MMBtu','$3.60 / MMBtu','Mon, 9 Mar','$4,500.00'])
  send({type:'canvasPlan',patch:{cutoff:'16:00'}})
  assert.equal(bound(c()).steps.at(-1)?.value,'$4,250.00')
  compose('Changed payable')
  assert.deepEqual(s().compositions!.slice(1),sources)
  assert.deepEqual(s().compositions![0].canvas.sources,{fixing:1,calendar:2})
})
