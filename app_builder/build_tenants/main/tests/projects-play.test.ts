// T-005 · A recorded visit is a view. It does not establish which click led there.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Model, pin, ref, stamp} from '../code/projects/model.ts'
import {Project, createProject, update} from '../code/projects/state.ts'
import {begin, choices, current, describe, describer, readVisits, step, type Action, type Replay} from '../code/projects/play/route.ts'

const data=(name:string)=>JSON.parse(readFileSync(new URL('../../../examples/project-recovery/'+name+'.json',import.meta.url),'utf8'))
const original=Project.parse(data('project'))
const catalog=Model.array().parse(data('models'))
const visits=[...original.trail,original.view]
const start=begin(original)

test('Only the verified reading carries a supported item. Comparison and choices keep their public descriptions',()=>{
  const [from,to]=catalog
  const route=readVisits(original,catalog)
  assert.equal(route.length,visits.length)
  assert.equal(route[0].item,undefined)
  assert.equal(route[1].item,undefined)
  assert.deepEqual(route.at(-1)?.item,to.items.find(i=>i.id==='gap'))
  assert.equal('item' in describe(original.view,original,catalog),false)
  assert.ok(choices(start,catalog).every(c=>!('item' in c)))
  for(const sources of [[from],[from,{...to,title:'Changed'}],[to]]){
    const blocked=readVisits(original,sources).at(-1)!
    assert.ok(blocked.problem)
    assert.equal(blocked.item,undefined)
  }
})
function run(initial:Replay,...actions:Action[]){
  return actions.reduce((r,a)=>step(r,a,catalog),initial)
}
const seek=(index:number)=>run(start,{type:'seek',index})
function choose(r:Replay,name:string){
  const action=choices(r,catalog).find(option=>option.title===name)
  assert.ok(action&&!action.problem,name)
  return run(r,{type:'choose',key:action.key})
}

test('Every recorded view including both overviews retains its exact prefix and prior focus',()=>{
  assert.deepEqual(start,{original,branch:null,index:0,playing:false,generation:0,track:'original'})
  const replay=visits.map((_,i)=>current(seek(i)))
  assert.deepEqual(replay.map(p=>p.view),visits)
  assert.deepEqual(replay.map(p=>p.trail),visits.map((_,i)=>visits.slice(0,i)))
  assert.deepEqual(replay.map(p=>describe(p.view,p,catalog).title),[
    'Project overview','Moving a project','Find my evidence','Switching browsers','Project file only','Open the project','Missing evidence'
  ])
  const prior=update(original,catalog,{type:'back'}).project
  const skipped=update(original,catalog,{type:'retrace',steps:2}).project
  assert.deepEqual(current(run(seek(6),{type:'previous'})),prior)
  assert.match(prior.view.focus,/can reveal/)
  assert.notDeepEqual(skipped.view,prior.view)
  assert.deepEqual(current(seek(4)),skipped)
  assert.deepEqual(current(run(seek(4),{type:'next'})),prior)
})

test('Ticks are consumed once. Pause, seek, restart and manual moves invalidate earlier ticks',()=>{
  const playing=run(start,{type:'play'})
  assert.ok(playing.playing)
  const tick={type:'tick',generation:playing.generation} as const
  const first=run(playing,tick)
  assert.equal(first.index,1)
  assert.equal(run(first,tick),first)
  for(const action of [{type:'pause'},{type:'seek',index:4},{type:'restart'},{type:'next'},{type:'previous'}] as const){
    const paused=run(playing,action)
    assert.equal(paused.playing,false)
    assert.equal(run(paused,tick),paused)
    const resumed=run(paused,{type:'play'})
    assert.equal(run(resumed,tick),resumed)
  }
  let replay=playing
  for(let index=1;index<visits.length;index++){
    replay=run(replay,{type:'tick',generation:replay.generation})
    assert.equal(replay.index,index)
    assert.equal(replay.playing,index<visits.length-1)
  }
  assert.equal(run(replay,{type:'play'}).index,0)
  assert.equal(run(replay,{type:'restart'}).index,0)
  for(const index of [-1,NaN,1.5,Infinity,visits.length])assert.equal(run(start,{type:'seek',index}),start)
  assert.equal(run(start,{type:'switch',track:'branch'}),start)
  const single=begin(createProject('empty','Empty'))
  assert.equal(run(single,{type:'play'}).playing,false)
  assert.deepEqual(choices(single,catalog),[])
})

test('A labelled branch keeps the prefix, discards later visits and never edits the original',()=>{
  const snapshot=structuredClone(original)
  const here=seek(4)
  const options=choices(here,catalog)
  assert.equal(options.find(c=>c.title==='Open the project')?.recorded,true)
  const alternative=options.find(c=>c.title==='The saved place')!
  assert.match(alternative.label,/preserves/)
  assert.equal(alternative.recorded,false)
  const fork=choose(here,'The saved place')
  const playing=run(here,{type:'play'})
  const interrupted=choose(playing,'The saved place')
  assert.equal(run(interrupted,{type:'tick',generation:playing.generation}),interrupted)
  assert.deepEqual(interrupted.branch,fork.branch)
  assert.equal(fork.track,'branch')
  assert.equal(fork.playing,false)
  assert.equal(fork.index,5)
  assert.deepEqual(fork.branch!.trail,visits.slice(0,5))
  assert.equal(current(fork).view.selection?.item,'place')
  assert.equal(run(fork,{type:'choose',key:alternative.key}),fork)
  const later=choose(fork,'A shortcut for Back')
  assert.equal(later.index,6)
  assert.equal(later.branch?.view.selection?.item,'shortcut')
  assert.equal(fork.branch!.trail.length,5)
  const back=run(later,{type:'switch',track:'original'})
  assert.deepEqual(current(back),snapshot)
  assert.deepEqual(run(back,{type:'switch',track:'branch'}).branch,later.branch)
  assert.equal(run(later,{type:'restart'}).index,0)
  assert.deepEqual(original,snapshot)
})

test('A model and an item can be chosen from overviews. Repeated destinations remain separate visits',()=>{
  assert.deepEqual(choices(start,catalog).map(c=>[c.title,c.recorded]),[['Moving a project',true],['Source checks',false]])
  const model=choose(start,'Source checks')
  assert.equal(current(model).view.active?.model,'recovery')
  const detail=choose(model,'Open the project')
  const again=choose(choose(detail,'Missing evidence'),'Open the project')
  assert.equal(again.index,4)
  assert.deepEqual(current(again).view,current(detail).view)
  assert.equal(run(again,{type:'switch',track:'original'}).index,4)
  const longer=choose(seek(6),'Match the revision')
  assert.equal(longer.index,7)
  assert.equal(run(longer,{type:'switch',track:'original'}).index,6)
})

test('An unavailable or conflicting source never supplies an item, a click or a replacement title',()=>{
  const [from,to]=catalog
  const at=seek(4)
  const originalAction=choices(at,catalog).find(c=>c.recorded)!
  for(const bad of [[],[{...to,revision:'2'}],[{...to,title:'Other source'}],[to,to]]){
    const models=[from,...bad]
    const blocked=choices(at,models).find(c=>c.recorded)!
    assert.match(blocked.problem!,/unavailable|conflict/)
    assert.notEqual(blocked.title,'Open the project')
    assert.equal(step(at,{type:'choose',key:originalAction.key},models),at)
    assert.ok(describe(visits[5],original,models).problem)
    assert.deepEqual(choices(seek(5),models),[])
    assert.ok(choices(at,models).some(c=>c.title==='The saved place'&&!c.problem))
  }
})

test('Same names and repeated link labels are separated by identity, direction and role. Missing inputs stay blocked',()=>{
  const [source]=catalog
  const first=source.items[0]
  const target=pin(source)
  const model=Model.parse({...source,items:[
    {...first,id:'decision',requires:['left','right']},{...first,id:'a'},{...first,id:'b'},
    {...first,id:'unsupported',basis:'derived',requires:['missing']}
  ],links:[
    {from:'decision',to:ref(target,'a'),kind:'input',input:'left',label:'uses'},
    {from:'decision',to:ref(target,'b'),kind:'input',input:'right',label:'uses'},
    {from:'decision',to:ref(target,'a'),kind:'relation',label:'uses'},
    {from:'decision',to:ref(target,'a'),kind:'evidence',label:'uses'},
    {from:'decision',to:ref(target,'lost'),kind:'relation',label:'missing'},
    {from:'decision',to:ref(target,'unsupported'),kind:'relation',label:'result'}
  ]})
  const project={...createProject('local','Local'),members:[{...target,stamp:stamp(model)}]}
  const visits=begin(update(project,[model],{type:'select',ref:ref(target,'decision')}).project)
  const selected=step(visits,{type:'next'},[model])
  const options=choices(selected,[model])
  assert.equal(new Set(options.map(c=>c.key)).size,6)
  assert.equal(new Set(options.map(c=>c.label)).size,6)
  const left=options.find(c=>c.label.includes('left'))!
  const right=options.find(c=>c.label.includes('right'))!
  assert.notEqual(left.detail,right.detail)
  assert.equal(left.title,right.title)
  const moved=step(selected,{type:'choose',key:right.key},[model])
  assert.equal(current(moved).view.selection?.item,'b')
  assert.notEqual(choices(moved,[model])[0].label,right.label)
  for(const blocked of options.filter(c=>c.problem)){
    assert.match(blocked.problem!,/missing/i)
    assert.equal(step(selected,{type:'choose',key:blocked.key},[model]),selected)
  }
  assert.equal(options.filter(c=>c.problem).length,2)
})

test('Model overview and repeated visits verify a source once per operation and recheck on replacement',()=>{
  const base=catalog[0]
  const items=Array.from({length:640},(_,i)=>({...base.items[0],id:String(i)}))
  let reads=0
  const model={...base,items,links:[],get summary(){reads++;return base.summary}}
  const project={...createProject('many','Large'),members:[{...pin(model),stamp:stamp(model)}]}
  const overview=update(project,[model],{type:'open',pin:pin(model)}).project
  const replay=step(begin(overview),{type:'next'},[model])
  reads=0
  assert.equal(choices(replay,[model]).length,640)
  assert.equal(reads,1)
  const visit=describer(overview,[model])
  for(const item of items){
    const v={...overview.view,selection:ref(pin(model),item.id)}
    assert.equal(visit(v).title,item.title)
  }
  assert.equal(reads,2)
  const changed=[{...model,title:'Conflicting source'}]
  assert.match(describer(overview,changed)(overview.view).problem!,/conflict/)
  assert.deepEqual(choices(replay,changed),[])
})
