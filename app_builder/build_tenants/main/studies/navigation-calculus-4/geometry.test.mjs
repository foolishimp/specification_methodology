import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogue} from './catalogue.mjs'
import {cameraStep,initial,transition,save,restore} from './navigation.mjs'
import {atlas,camera,local,project,moveCamera,focusFrame,fit,midpoint,scene,travel,pathKey} from './geometry.mjs'
const d=catalogue(),world=atlas(d),root=world.root,zero={x:0,y:0}
const act=(state,type,fields={})=>transition(d,state,{type,...fields})
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' ≠ '+b)
const same=(a,b)=>{near(a.x,b.x);near(a.y,b.y);if(a.k)near(a.k,b.k)}
const at=(parent,id)=>parent.sites.find(p=>p.id===id)
const harbour=at(root,'harbour').inside,terminal=at(harbour,'terminal').inside
const sizes=[{w:1065,h:625},{w:390,h:250}]
test('all occurrence transforms invert and retain exact routes, including parallel interiors',()=>{
  assert.equal(world.sites.length,761)
  assert.equal(new Set(world.sites.map(p=>p.n.id)).size,747)
  assert.equal(world.frames.size,151)
  for(const size of sizes)for(const f of world.frames.values()){
    const c=fit(f,size)
    const v=local(f,c,size)
    same(c,camera(f,v,size))
    assert.equal(world.frames.get(pathKey(v.path)),f)
    const s=scene(world,c,size)
    assert.ok(f.sites.every(p=>s.sites.some(q=>q.p===p&&q.opacity>.99)))
    assert.ok(s.sites.length<80)
    for(const p of f.sites){
      const pt=project(c,p)
      assert.ok(Math.abs(pt.x)<size.w/2&&Math.abs(pt.y)<size.h/2)
      if(p.inside)same(project(c,p.inside),pt)
    }
  }
  const gates=[...world.frames.values()].filter(f=>f.id==='substation')
  assert.ok(gates.length>=2)
  assert.notEqual(gates[0].key,gates[1].key)
  assert.notEqual(gates[0].x,gates[1].x)
})
test('continuous cursor zoom through mixed detail, change reference frame without any screen displacement and reverse',()=>{
  for(const size of sizes){
    const initial=fit(root,size),anchor=project(initial,harbour)
    let f=root,c=initial,mixed=false,changes=[]
    for(const direction of [1,-1])for(let i=0;i<80;i++){
      const prev=c
      c=moveCamera(world,size,c,anchor,anchor,Math.exp(.016*direction))
      near(c.k/prev.k,Math.exp(.016*direction))
      same(project(c,harbour),anchor)
      const next=focusFrame(world,size,c,f,anchor)
      const other=camera(next,local(next,c,size),size)
      for(const p of harbour.sites)same(project(c,p),project(other,p))
      const view=scene(world,c,size)
      const a=view.sites.find(s=>s.p.inside===harbour),b=view.sites.find(s=>s.p.frame===harbour)
      if(a&&b&&a.opacity>.2&&b.opacity>.2){
        near(a.opacity+b.opacity,1)
        mixed=true
      }
      assert.ok(view.sites.some(s=>s.opacity>=.5))
      if(f!==next)changes.push(next.id)
      f=next
    }
    assert.ok(mixed)
    assert.deepEqual(changes,['harbour','atlas'])
    same(c,initial)
  }
})
test('single sibling drag stays linear through the seam, neighbours share one frame of animation, hysteresis holds',()=>{
  for(const size of sizes){
    const audit=at(harbour,'audit').inside
    let f=terminal,c=fit(f,size)
    const distance=(audit.x-terminal.x)*c.k
    const delta={x:-distance/120,y:0}
    let both=false,changes=[]
    for(let i=1;i<=120;i++){
      c=moveCamera(world,size,c,zero,delta,1)
      near(project(c,terminal).x,delta.x*i)
      near(project(c,audit).x,distance+delta.x*i)
      const next=focusFrame(world,size,c,f)
      if(next!==f)changes.push(next.id)
      f=next
      const visible=scene(world,c,size).sites.filter(s=>s.opacity>.5&&Math.abs(s.x)<size.w/2)
      if(visible.some(s=>s.p.frame===terminal)&&visible.some(s=>s.p.frame===audit))both=true
    }
    assert.ok(both)
    assert.deepEqual(changes,['audit'])
    same(c,fit(audit,size))
    for(let i=0;i<40;i++){
      const between={...c,x:(terminal.x+audit.x)/2+Math.sin(i)/c.k}
      assert.equal(focusFrame(world,size,between,f),f)
    }
  }
})
test('two-finger translation and scaling preserve the moving centroid and reverse',()=>{
  const a=midpoint([{x:-30,y:20},{x:30,y:20}]),b=midpoint([{x:-65,y:5},{x:115,y:5}])
  for(const size of sizes){
    const c=fit(root,size),next=moveCamera(world,size,c,a,b,b.d/a.d)
    same(project(next,{x:a.x/c.k,y:a.y/c.k}),b)
    near(next.k/c.k,3)
    same(moveCamera(world,size,next,b,a,a.d/b.d),c)
  }
})
test('one uninterrupted deep zoom keeps one history origin, case, inspection, kept camera and exact Back',()=>{
  const size=sizes[0]
  const start=act(act(act(initial(d),'find',{id:'terminal'}),'branch',{scenario:'fast'}),'overlay',{value:'Evidence'})
  let s=start, f=terminal,c=fit(f,size), gesture={}
  const gate=at(f,'gate').inside
  const anchor=project(c,gate)
  for(let i=0;i<65;i++){
    c=moveCamera(world,size,c,anchor,anchor,1.022)
    const next=focusFrame(world,size,c,f,anchor)
    s=cameraStep(d,s,local(next,c,size),gesture)
    f=next
  }
  assert.equal(f,gate)
  assert.equal(s.back.length,start.back.length+1)
  assert.deepEqual(s.visit.cases,start.visit.cases)
  assert.equal(s.visit.overlay,'Evidence')
  same(camera(f,s.visit,size),c)
  assert.deepEqual(act(restore(d,save(d,s)),'back'),start)
  const kept=act(s,'keep')
  assert.deepEqual(act(act(restore(d,save(d,kept)),'back'),'find',{kept:0}).visit,s.visit)
  const capture=act(s,'inspect').visit.mirror
  assert.deepEqual(capture.path,s.visit.path)
  near(capture.z,s.visit.z)
  assert.throws(()=>act(s,'pan',{path:[{surface:'atlas',pick:'terminal'}],x:0,y:0,z:1}),/Broken placement/)
})
test('continuous flights reverse and keep detail visible, including a distant return',()=>{
  for(const size of sizes){
    const a=fit(terminal,size)
    for(const other of [harbour,at(root,'trade').inside,at(terminal,'gate').inside]){
      const b=fit(other,size)
      for(let i=0;i<=50;i++){
        const c=travel(a,b,i/50,size)
        same(c,travel(b,a,1-i/50,size))
        assert.ok(scene(world,c,size).sites.some(p=>p.opacity>=.5))
      }
    }
  }
})
test('one continuous multi-region gesture, soft outer bounds and independent Arrange geometry',()=>{
  const size=sizes[0]
  const start=act(initial(d),'find',{id:'terminal'})
  let s=start
  const gesture={}
  for(const id of ['audit','supply','audit','terminal','audit']){
    const frame=at(harbour,id).inside
    s=cameraStep(d,s,local(frame,fit(frame,size),size),gesture)
    assert.equal(s.visit.surface,id)
    assert.equal(s.back.length,start.back.length+1)
    assert.deepEqual(s.positions,{})
  }
  assert.deepEqual(act(s,'back'),start)
  const moved=act(act(start,'select',{pick:'gate'}),'move',{x:350,y:150})
  const after=atlas(d,moved.positions),t=after.frames.get(terminal.key)
  assert.equal(at(t,'gate').u,350)
  assert.equal(at(t,'gate').inside.x,t.x+350*t.unit)
  assert.equal(at(at(after.root,'harbour').inside,'audit').inside.sites[1].u,127.5)
  const c=fit(t,size)
  for(const p of t.sites)assert.ok(Math.abs(project(c,p).x)<size.w/2)
  const far=moveCamera(world,size,fit(root,size),zero,{x:1e7,y:1e7},1)
  assert.ok(Math.abs(far.x)<1000&&Math.abs(far.y)<1000)
})

test('roaming recalls exact occurrences, null and explicit choices without changing visits or saved schema',()=>{
  const choices=new Map(),g={},size=sizes[0]
  const a=at(terminal,'gate').inside,b=at(at(harbour,'audit').inside,'gate').inside
  const start=initial(d)
  let s=start
  function roam(f,pick){
    const prior=s.visit
    s=cameraStep(d,s,{...local(f,fit(f,size),size),pick},g,choices)
    choices.set(pathKey(prior.path),prior.pick)
    same(camera(f,s.visit,size),fit(f,size))
    return s.visit.pick
  }
  assert.equal(roam(a),null)
  const id=a.sites[0].id
  s=act(s,'select',{pick:id})
  assert.equal(roam(b),null)
  assert.equal(roam(a),id)
  assert.equal(roam(terminal),'gate')
  assert.equal(roam(a,null),null)
  roam(b)
  assert.equal(roam(a),null)
  roam(b)
  assert.equal(roam(a,id),id)
  assert.equal(s.back.length,1)
  assert.deepEqual(act(restore(d,save(d,s)),'back'),start)
})
