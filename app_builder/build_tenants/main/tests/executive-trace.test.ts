// T-022. The origin, inspection events and review are the only inputs.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {makeReview,verifyReview,type Review} from '../code/executive/review.ts'
import {begin,choices,openPlace,savePlace,update,type Action,type Trace} from '../code/executive/trace/trace.ts'
import {key,type Ref} from '../code/projects/model.ts'

const workspace=JSON.parse(readFileSync(new URL('../../../examples/self-evolution/challenge-project.json',import.meta.url),'utf8'))
const review=(id:string,rev:string)=>verifyReview(workspace.applications.flatMap(h=>h.reviews)
  .find((r:Review)=>r.brief.id===id&&r.brief.revision===rev))
const upgrade=await review('parallel-upgrades','2'),oil=await review('delivery-review','B')
const previous=await review('self-evolution','4')
function act(t:Trace,a:Action){
  const after=update(t,a)
  assert.equal(after.error,null,JSON.stringify(a)+' · '+after.error)
  return after
}
function refused(t:Trace,a:Action){
  const {error,...rest}=update(t,a)
  assert.ok(error)
  assert.deepEqual({...rest,error:t.error},t)
}
const choice=(t:Trace,target:Ref)=>choices(t).find(c=>key(c.ref)===key(target))!
const sources=(t:Trace)=>choices(t).filter(c=>c.direction==='out'&&c.kind==='evidence')
const restore=(t:Trace)=>openPlace(t.review,t.step,savePlace(t))

for(const [subject,from,to] of [[upgrade,'scope','replay'],[oil,'observe','adjust']] as const){
  test(subject.brief.id+' · Select from another step, inspect every sibling and replay each actual return',()=>{
    const original=structuredClone(subject)
    const start=begin(subject,from)
    assert.equal(start.project.view.selection?.item,from)
    const target=act(start,{type:'step',step:to,fromFocus:'choose',via:'keyboard'})
    assert.equal(target.project.view.selection?.item,to)
    const records=sources(target)
    assert.deepEqual(records.map(c=>c.ref),subject.brief.steps.find(s=>s.id===to)!.sources)
    let t=target
    for(const c of records)t=act(t,{type:'append',key:c.key})
    t=act(t,{type:'view',patch:{focus:'other',x:37,y:-12,zoom:1.4,layer:'map',scrollY:7}})
    const before=restore(t)
    assert.deepEqual(before.queue.map(c=>c.key),records.map(c=>c.key))
    for(const record of records){
      t=act(t,{type:'next',fromFocus:'next'})
      assert.deepEqual(t.project.view.selection,record.ref)
      assert.deepEqual(restore(t).project,t.project)
    }
    assert.equal(t.queue.length,0)
    for(const record of records.slice().reverse()){
      assert.deepEqual(t.project.view.selection,record.ref)
      t=act(t,{type:'back'})
    }
    assert.deepEqual(t.project.view,{...before.project.view,focus:'next'})
    const rewound=act(t,{type:'seek',cursor:before.cursor})
    assert.deepEqual(rewound.project,before.project)
    assert.deepEqual(rewound.queue,before.queue)
    refused(rewound,{type:'next'})
    assert.deepEqual(restore(rewound),rewound)
    assert.deepEqual(act(rewound,{type:'resume'}),t)
    assert.deepEqual(subject,original)
  })
}
test('Application, step, exact source and related item retain the real origin on both paths to one record',()=>{
  for(const [subject,step] of [[previous,'compare'],[oil,'adjust']] as const){
    let t=begin(subject,null)
    assert.equal(t.project.view.selection,null)
    const entry=choices(t).find(c=>c.ref.item===step)!
    t=act(t,{type:'visit',key:entry.key,fromFocus:'at-start'})
    const c=choice(t,{model:'oil-accounts',revision:'1',item:'batch'})
    const origin=t.project.view
    t=act(t,{type:'visit',key:c.key,fromFocus:'list-'+c.key})
    assert.equal(t.project.view.selection?.item,'batch')
    const relation=choices(t).find(r=>r.direction!=='step'&&!r.problem)!
    t=act(t,{type:'visit',key:relation.key})
    t=act(restore(t),{type:'back'})
    assert.equal(t.project.view.selection?.item,'batch')
    t=act(t,{type:'back'})
    assert.deepEqual(t.project.view,{...origin,focus:'list-'+c.key})
    assert.equal(act(t,{type:'back'}).project.view.focus,'at-start')
  }
})
test('Kept is independent of visit history. A fork at an old view cannot edit either original.',()=>{
  const t=begin(upgrade,'replay')
  const [first,second]=sources(t)
  const a=act(t,{type:'keep',ref:first.ref})
  const b=act(a,{type:'keep',ref:second.ref})
  assert.deepEqual(a.project.trail,b.project.trail)
  assert.deepEqual(restore(a).project.kept,[first.ref])
  assert.deepEqual(restore(b).project.kept,[first.ref,second.ref])
  const viewed=act(b,{type:'view',patch:{x:42}})
  const moved=act(viewed,{type:'view',patch:{zoom:1.2}})
  assert.equal(moved.events.length,viewed.events.length)
  const original=act(act(moved,{type:'visit',key:first.key}),{type:'seek',cursor:moved.cursor})
  const fork=act(original,{type:'fork'})
  assert.equal(fork.branch,true)
  refused(fork,{type:'fork'})
  const panned=act(fork,{type:'view',patch:{x:13}})
  const changed=act(panned,{type:'keep',ref:first.ref})
  const trial=act(changed,{type:'visit',key:second.key})
  assert.deepEqual(trial.project.kept,[second.ref])
  assert.deepEqual(restore(trial),trial)
  assert.deepEqual(act(restore(trial),{type:'discard'}),original)
  assert.deepEqual(act(original,{type:'resume'}).project.view.selection,first.ref)
})
test('Cancel preserves completed steps. Revalidation rejects wrong review, replaced origin, target or relation.',()=>{
  const t=begin(oil,'adjust'),[a,b]=sources(t)
  const queue=act(act(t,{type:'append',key:a.key}),{type:'append',key:b.key})
  refused(queue,{type:'append',key:a.key})
  const first=act(queue,{type:'next'})
  const cancelled=act(first,{type:'cancel'})
  assert.deepEqual(cancelled.project,first.project)
  assert.equal(cancelled.queue.length,0)
  refused(cancelled,{type:'next'})
  refused({...queue,review:previous},{type:'next'})
  refused({...queue,queue:[{...a,ref:b.ref}]},{type:'next'})
  refused({...queue,queue:[{...a,origin:null}]},{type:'next'})
  const stale=structuredClone(queue)
  stale.review.models[0].links.find(l=>l.from==='adjust'&&l.kind==='evidence')!.label='changed'
  refused(stale,{type:'next'})
  refused(t,{type:'visit',key:a.label})
  refused(t,{type:'keep',ref:{...a.ref,revision:'next'}})
})
test('Two identical titles in an unfamiliar subject need exact keys. Unavailable evidence stays blocked.',async()=>{
  const pin={model:'library',revision:'7'}
  const items=['north','south'].map(id=>({id,title:'Reading room',summary:'Floor',kind:'Room',evidence:[],basis:'observed'}))
  const refs=items.map(i=>({...pin,item:i.id}))
  const source={format:'multiverse.model/1',id:pin.model,revision:pin.revision,title:'Public library',owner:'Town',summary:'Map',items,
    links:[{from:'north',to:{...pin,item:'roof'},kind:'relation',label:'above'}]}
  const step={id:'locate',title:'Find',action:'Find a room',owner:'Library',kind:'human',sources:refs}
  const brief={...upgrade.brief,id:'venue',revision:'1',title:'Plan a visit',steps:[step],feedback:undefined}
  const r=await makeReview(brief,[source])
  const start=begin(r,'locate')
  const [a,b]=sources(start)
  assert.equal(a.title,b.title)
  assert.notEqual(a.key,b.key)
  const t=act(start,{type:'visit',key:a.key})
  const missing=choices(t).find(c=>c.ref.item==='roof')!
  assert.ok(missing.problem)
  refused(t,{type:'visit',key:missing.key})
  refused(t,{type:'append',key:missing.key})
  assert.throws(()=>begin(r,'missing'))
})
test('Restore is fail-closed before parsing and through the entire history including the unseen tail',()=>{
  const t=begin(upgrade,'replay'),[a,b]=sources(t)
  const place=JSON.parse(savePlace(act(act(t,{type:'visit',key:a.key}),{type:'seek',cursor:0})))
  const open=(raw:string)=>openPlace(upgrade,'replay',raw)
  assert.throws(()=>openPlace(upgrade,'replay','{',false),/isolat/i)
  assert.throws(()=>openPlace(oil,'adjust',JSON.stringify(place)))
  assert.throws(()=>openPlace(upgrade,'scope',JSON.stringify(place)))
  for(const bad of [{...place,extra:'publish'},{...place,review:oil.id},{...place,step:'scope'},
    {...place,events:[{...place.events[0],key:b.key}]},{...place,cursor:8},{...place,events:Array(129).fill(place.events[0])},
    {...place,events:[{type:'retry'}]},{...place,kept:[b.ref]},{...place,view:{...place.view,x:940}}])
    assert.throws(()=>open(JSON.stringify(bad)))
  for(const raw of ['{','null',' '.repeat(262145)])assert.throws(()=>open(raw))
  for(const a of [{type:'live'},{type:'retry'},{type:'view',patch:{x:Infinity}},{type:'view',patch:{focus:''}},
    {type:'seek',cursor:-1},{type:'next',extra:true},{type:'visit',key:'?'}])refused(t,a as Action)
})
test('Capacity is bounded including a safe Cancel. Earlier events remain readable.',()=>{
  let t=begin(upgrade,'replay')
  for(let i=0;i<126;i++)t=act(t,{type:'keep',ref:t.project.view.selection!})
  t=act(t,{type:'append',key:sources(t)[0].key})
  refused(t,{type:'view',patch:{x:1}})
  t=act(t,{type:'cancel'})
  assert.equal(t.events.length,128)
  refused(t,{type:'overview'})
  assert.equal(act(restore(t),{type:'seek',cursor:0}).cursor,0)
})

test('Pointer view patches merge on one track only. Imported cursor and branch prefixes are checked.',()=>{
  const start=begin(upgrade,null)
  const first=act(start,{type:'view',patch:{x:15},via:'pointer'})
  const tip=act(first,{type:'view',patch:{x:31},via:'pointer'})
  assert.equal(tip.cursor,1)
  assert.equal(tip.events[0].via,'pointer')
  const branch=act(act(tip,{type:'fork'}),{type:'view',patch:{y:7},via:'pointer'})
  assert.equal(branch.events.length,2)
  assert.deepEqual(restore(branch),branch)
  assert.deepEqual(act(restore(branch),{type:'discard'}),tip)
  const raw=JSON.parse(savePlace(branch))
  raw.original.events[0].patch.x=23
  assert.throws(()=>openPlace(upgrade,null,JSON.stringify(raw)))
  for(const step of ['',null,'replay']){
    assert.throws(()=>openPlace(upgrade,step,savePlace(begin(upgrade,'scope'))))
  }
  assert.throws(()=>begin(upgrade,''))
})

test('Eight choices can be queued without starting any. Cancel and restore keep the cursor exact.',async()=>{
  const steps=Array.from({length:9},(_,i)=>({id:'s'+i,title:'Place '+i,owner:'A',action:'Inspect',kind:'human',sources:[]}))
  const review=await makeReview({...upgrade.brief,id:'test',revision:'a',steps,feedback:undefined})
  let t=begin(review,null)
  const list=choices(t)
  for(const c of list.slice(0,8))t=act(t,{type:'append',key:c.key,via:'keyboard'})
  refused(t,{type:'append',key:list[8].key})
  assert.deepEqual(restore(t).queue,t.queue)
  assert.equal(t.project.view.selection,null)
  const cancelled=act(t,{type:'cancel',via:'keyboard'})
  assert.equal(restore(cancelled).queue.length,0)
})
