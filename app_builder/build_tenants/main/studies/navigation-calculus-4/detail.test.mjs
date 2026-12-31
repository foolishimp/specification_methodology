import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogue} from './catalogue.mjs'
import {atlas,scene,fit,project,local,pathKey,lens} from './geometry.mjs'
import {initial,transition} from './navigation.mjs'
import {defaults,expansion,changeMode,override,connections,network,clip,miniCamera,miniTarget,viewport,snapshot,recall,storeViews,loadViews} from './detail.mjs'
const d=catalogue(),world=atlas(d),root=world.root,size={w:1058,h:620}
const inside=(f,id)=>f.sites.find(p=>p.id===id).inside
const harbour=inside(root,'harbour'),trade=inside(root,'trade')
const terminal=inside(harbour,'terminal'),audit=inside(harbour,'audit')
const entrance=inside(terminal,'gate'),record=inside(audit,'gate')
const all={...defaults,mode:'Maximum'}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7)
const act=(s,type,rest={})=>transition(d,s,{type,...rest})
test('floor resolves each occurrence and every unambiguous edge from the data',()=>{
  const links=connections(world),open=expansion(world,root,.45,all)
  assert.equal(open.size,151)
  assert.equal(world.sites.length,761)
  for(const {a,b,edge} of links){
    assert.ok(a.n.links.includes(edge))
    assert.equal(edge.to,b.ref)
    if(a.frame!==b.frame)assert.equal(world.sites.filter(p=>p.ref===b.ref).length,1)
  }
  for(const size of [{w:390,h:250},{w:1050,h:612}]){
    const c={x:0,y:0,k:.45*lens(size)/root.span}
    const resolved=scene(world,c,size,null,open)
    assert.equal(resolved.regions.length,150)
    assert.equal(resolved.sites.length+resolved.regions.length,761)
    assert.deepEqual(network(links,open,c,size).counts,[482,657])
    assert.equal(scene(world,c,size).sites.length,7)
  }
})
test('clip includes spanning segments and culls offscreen structure at depth',()=>{
  const size={w:100,h:80}
  assert.deepEqual(clip({x:-100,y:-60},{x:100,y:60},size),[{x:-50,y:-30},{x:50,y:30}])
  assert.equal(clip({x:55,y:-60},{x:51,y:60},size),null)
  const open=expansion(world,record,1,all),c=fit(record,size)
  assert.ok(scene(world,c,size,null,open).regions.length<30)
  assert.ok(network(connections(world),open,c,size).counts[1]<100)
})
test('Hold captures resolved regions beyond the viewport and survives pan and scale',()=>{
  const v={...initial(d).visit,path:terminal.path,z:1}
  const hold=changeMode(world,v,defaults,'Hold')
  assert.ok(hold.held.includes(trade.key)&&hold.held.includes(audit.key))
  assert.ok(!hold.held.includes(entrance.key))
  assert.deepEqual(expansion(world,root,.45,hold),expansion(world,record,14,hold))
  assert.deepEqual(expansion(world,record,1,{...defaults,mode:'Minimal'}),new Set([root.key,harbour.key,audit.key,record.key]))
})
test('Custom inherits along each route, promotes only necessary ancestors and bypasses cleanly',()=>{
  assert.equal(record.id,entrance.id)
  let p=override(defaults,harbour.key,'Maximum',true)
  p=override(p,terminal.key,'Minimal')
  p=override(p,trade.key,'Maximum')
  let open=expansion(world,root,.45,p)
  assert.ok(open.has(record.key)&&open.has(trade.key)&&!open.has(terminal.key)&&!open.has(entrance.key))
  p=override(p,entrance.key,'Automatic')
  assert.ok(!expansion(world,root,.45,p).has(entrance.key))
  assert.ok(expansion(world,entrance,1,p).has(entrance.key))
  p=override(p,entrance.key,'Maximum')
  assert.ok(expansion(world,root,.45,p).has(terminal.key))
  p=override(p,entrance.key,'Inherit')
  assert.deepEqual(expansion(world,root,.45,{...p,mode:'Automatic'}),new Set([root.key]))
  assert.deepEqual(expansion(world,root,.45,p),open)
  assert.deepEqual(override(p,trade.key,'Maximum',true).rules,{[trade.key]:'Maximum'})
})
test('minimap maps the actual viewport, click and drag distances at unchanged scale',()=>{
  const mini=miniCamera(harbour,{w:192,h:133})
  const start=fit(terminal,size),a=project(mini,terminal),b=project(mini,audit)
  const v=viewport(mini,start,size)
  near(v.width/mini.k,size.w/start.k)
  near(v.y+v.height/2,a.y)
  const next=miniTarget(start,b,mini,a)
  near(next.x,audit.x);near(next.y,audit.y);near(next.k,start.k)
  near(miniTarget(next,a,mini,b).x,start.x)
})
test('named views restore exact alias, camera and preferences while retaining the active trial and layout',()=>{
  const prefs=changeMode(world,initial(d).visit,{...override(defaults,trade.key,'Maximum'),scope:harbour.key,mini:'open'},'Hold')
  const start=act(initial(d),'find',{id:'terminal'})
  const trial=act(start,'branch',{scenario:'fast'})
  const v={...start.visit,...local(record,fit(record,size),size),pick:record.sites[0].id,x:17,y:-3,z:1.7,overlay:'Risk'}
  const item=snapshot('East',v,prefs)
  assert.ok(!('cases' in item||'via' in item))
  const {next,prefs:loaded}=recall(d,world,trial,{...item,cases:{},via:{edge:'stale'}})
  assert.deepEqual(loaded,prefs)
  assert.equal(pathKey(next.visit.path),record.key)
  assert.deepEqual(snapshot('East',next.visit,loaded),item)
  assert.equal(next.visit.cases,trial.visit.cases)
  assert.equal(next.visit.positions,undefined)
  assert.equal(next.positions,trial.positions)
  assert.equal(next.visit.via,null)
  assert.deepEqual(act(next,'back'),trial)
})
test('view storage roundtrip, bad path, stale revision, invalid mode, broken Hold and denied storage',()=>{
  const item=snapshot('Home',initial(d).visit,defaults)
  const storage=new Map(),host={localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}}
  const read=()=>loadViews(d,world,host).items
  for(const items of [[item,{...item,name:'Second'}],[{...item,x:5}],[]]){
    storeViews(d,items,host)
    assert.deepEqual(read(),items)
  }
  for(const part of [{z:0},{frame:'fake'},{pick:'fake'},{prefs:{...defaults,mode:'trial'}},{prefs:{...defaults,rules:{fake:'Maximum'}}},{prefs:{...defaults,mode:'Hold',held:[record.key]}}]){
    storeViews(d,[{...item,...part}],host)
    assert.deepEqual(read(),[])
  }
  storeViews({revision:'old'},[item],host)
  assert.deepEqual(read(),[])
  const blocked={get localStorage(){throw Error('denied')}}
  assert.deepEqual(loadViews(d,world,blocked).items,[])
  assert.deepEqual(storeViews(d,[item],blocked).items,[item])
})

import {editViews,autoMini} from './detail.mjs'
test('automatic minimap leaves compact maps clear',()=>{
  assert.equal(autoMini({w:702,h:490},300),false)
  assert.equal(autoMini({w:1058,h:490},300),false)
  assert.equal(autoMini({w:1058,h:620},300),true)
})
test('automatic minimap stays clear near overview until the actual zoom reaches 150%',()=>{
  assert.equal(autoMini({w:1058,h:620},126),false)
  assert.equal(autoMini({w:900,h:550},149.99),false)
  assert.equal(autoMini({w:900,h:550},150),true)
})
test('outdated save cannot revive a deleted view or overwrite another tab',()=>{
  let text=null
  const host={localStorage:{getItem:()=>text,setItem:(k,t)=>{text=t}}}
  const a=snapshot('A',initial(d).visit,defaults),b={...a,name:'B'}
  const load=()=>loadViews(d,world,host)
  const write=(list,items)=>editViews(d,world,list,items,host)
  const p=write(load(),[a]),q=load()
  write(p,[])
  const retry=write(q,[a,b])
  assert.equal(retry.stale,true)
  assert.deepEqual(load().items,[])
  write(retry,[b])
  assert.deepEqual(load().items,[b])
  assert.equal(write(q,[]).stale,true)
  assert.deepEqual(load().items,[b])
  const blocked={get localStorage(){throw Error('blocked')}}
  const local=editViews(d,world,loadViews(d,world,blocked),[a,b],blocked)
  assert.deepEqual(editViews(d,world,local,[b],blocked).items,[b])
})
