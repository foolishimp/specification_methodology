// T-003 · REQ-UX-001/004. Compare every jump with the saved visits and with Back.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {examples} from '../code/projects/examples.ts'
import {initial,transition,type Command,type Message} from '../code/projects/host.ts'
import {pin,stamp,type Model} from '../code/projects/model.ts'
import {Project,update,type Msg,type View} from '../code/projects/state.ts'

const method=pin(examples[0]), builder=pin(examples[1])
const selection={...method,item:'work-authority'}
const overview:View={active:null,selection:null,layer:'list',focus:'list',query:'',scrollY:0,x:0,y:0,zoom:1}
const first={...overview,active:method,selection,focus:'keep',scrollY:72}
const second:View={...first,layer:'map',x:48,y:-48,zoom:1.25,focus:'canvas',scrollY:0}
const saved=Project.parse({
  format:'multiverse.project/1',id:'walk',name:'Repeated visits',
  members:examples.map(m=>({...pin(m),stamp:stamp(m)})),kept:[{...method,item:'intake'}],
  trail:[overview,first,second,{...second,focus:'search',query:'Authority to start'}],
  view:{...overview,active:builder,selection:{...builder,item:'probe'},focus:'evidence'}
})

function replay(catalog:Model[],steps:number){
  const messages:Message[]=[
    {type:'loaded',shelf:{catalog,projects:[saved],issues:[]}},
    {type:'resume',project:saved},{type:'dialog',dialog:'trail'},{type:'close'},
    {type:'navigate',msg:{type:'retrace',steps}}
  ]
  let s=initial
  const commands:Command[]=[...s.commands]
  for(const m of messages){
    s=transition(s,m)
    commands.push(...s.commands)
  }
  return {s,commands}
}
const openAndClose:Command[]=[
  {kind:'load'},{kind:'focus',place:'location'},{kind:'focus',place:'evidence',scrollY:0},
  {kind:'modal'},{kind:'focus',place:'evidence',scrollY:0}
]

test('Retrace restores one specific occurrence and retains exactly the older prefix',()=>{
  const original=structuredClone(saved)
  let back=saved
  for(let steps=1;steps<=saved.trail.length;steps++){
    back=update(back,examples,{type:'back'}).project
    const view=original.trail.at(-steps)!
    const expected={...original,view,trail:original.trail.slice(0,-steps)}
    const result=replay(examples,steps)
    const {s,commands}=result
    assert.deepEqual(s.project,expected)
    assert.deepEqual(s.project,back)
    assert.deepEqual(s.confirmed,original)
    assert.equal(s.dialog,null)
    assert.equal(s.place,view.focus)
    assert.equal(s.notice,null)
    assert.deepEqual(commands,[...openAndClose,{kind:'focus',place:view.focus,scrollY:view.scrollY}])
    assert.deepEqual(result,replay(examples,steps))
  }
  assert.deepEqual(saved,original)
})

test('Unavailable, changed or later source revisions never redirect an earlier visit',()=>{
  for(const models of [[],[{...examples[0],title:'Different'}],[{...examples[0],revision:'later'}]]){
    const {s,commands}=replay([...models,examples[1]],3)
    assert.deepEqual(s.project,{...saved,view:first,trail:[overview]})
    assert.equal(s.place,'keep')
    assert.ok(s.notice?.error)
    assert.deepEqual(commands,[...openAndClose,{kind:'focus',place:'location',scrollY:72}])
    const restored=transition(s,{type:'loaded',shelf:{catalog:examples,projects:[saved],issues:[]}})
    assert.deepEqual(restored.commands,[{kind:'focus',place:'keep',scrollY:72}])
  }
})

test('Refuse invalid distances without changing history or requesting effects',()=>{
  for(const steps of [0,-1,1.5,5,Infinity,NaN,Number.MAX_SAFE_INTEGER]){
    const {s,commands}=replay(examples,steps)
    assert.equal(s.project,saved)
    assert.ok(s.notice?.error)
    assert.deepEqual(commands,openAndClose)
  }
  const empty={...saved,trail:[]}
  assert.ok(update(empty,examples,{type:'retrace',steps:1}).error)
  for(const msg of [{type:'retrace',steps:'1'},{type:'retrace'},{type:'retrace',steps:1,extra:0}]){
    const result=update(saved,examples,msg as Msg)
    assert.equal(result.project,saved)
    assert.ok(result.error)
  }
})
