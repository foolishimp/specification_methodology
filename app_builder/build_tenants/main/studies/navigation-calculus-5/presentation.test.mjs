import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogue} from './catalogue.mjs'
import {initial,transition,save,questions,projection} from './navigation.mjs'
import {atlas,project,fit} from './geometry.mjs'
import {box,route,reading,description,drawings,presentation} from './presentation.mjs'
import {network,connections} from './detail.mjs'
const d=catalogue(),world=atlas(d)
const act=(s,type,args={})=>transition(d,s,{type,...args})
const find=id=>act(initial(d),'find',{id})
const value=(s,id)=>reading(d,s.visit,d.nodes[id],'Operations')

test('renderer and motion are separate validated preferences, even when storage is blocked',()=>{
  const memory=new Map(),host={localStorage:{setItem:(k,v)=>memory.set(k,v),getItem:k=>memory.get(k)}}
  const denied={get localStorage(){throw Error('blocked')}}
  const neutral={drawing:'Terrain',motion:'Smooth'}
  assert.deepEqual(presentation(undefined,denied),neutral)
  for(const drawing of drawings){
    const style={drawing,motion:'Instant'}
    assert.deepEqual(presentation(style,denied),style)
    presentation({...style,cases:{},visit:{}},host)
    assert.deepEqual(presentation(undefined,host),style)
  }
  assert.deepEqual([...memory.keys()],['multiverse.navigation.study5.presentation'])
  assert.deepEqual(presentation({drawing:'List',motion:'2'},host),neutral)
})

test('all 748 subjects retain overlay answers in every drawing without visit writes',()=>{
  const s=act(find('terminal'),'branch',{scenario:'fast'}),before=save(d,s)
  for(const n of Object.values(d.nodes)){
    const r=value(s,n.id)
    assert.ok(r.standing&&r.value!=null,n.id)
    for(const overlay of questions.slice(1)){
      const v={...s.visit,overlay},expected=projection(d,v,n)
      for(const drawing of drawings)assert.deepEqual(reading(d,v,n,drawing),expected)
    }
  }
  assert.equal(save(d,s),before)
})

test('Operations follows the reader clock, standpoint, unknowns and scoped decisions',()=>{
  const base=find('terminal')
  const late=act(base,'seek',{time:360})
  assert.match(description(value(base,'r7')),/Simulated.*Missing.*Value unknown/)
  assert.doesNotMatch(description(value(base,'r7')),/30 kWh/)
  assert.match(description(value(late,'r7')),/Simulated.*30 kWh/)
  assert.equal(value(late,'terminal').value,'Held at close')
  assert.match(description(value(act(base,'branch',{scenario:'fast'}),'harbour')),/Hypothetical · Faster.*Eligible/)
  assert.match(description(value(act(base,'seek',{complete:false}),'harbour')),/Incomplete inbox.*Decision unknown/)
  assert.match(description(value(act(base,'seek',{role:'Supplier'}),'harbour')),/unavailable.*Decision unknown/)
  assert.doesNotMatch(description(value(late,'m2')),/Held at close/)
  assert.equal(value(base,'chain').value,'9 places · 1 link')
  assert.match(description(value(base,'run0')),/Observed · retained run/)
})

test('Operations names the G7 projection and self-inspection source, including alternatives',()=>{
  const base=find('payable')
  assert.match(description(value(base,'trade')),/G7 settlement.*Derived.*4,250/)
  assert.match(description(value(act(base,'branch',{scenario:'later'}),'trade')),/G7 settlement.*Hypothetical.*4,500/)
  assert.match(description(value(base,'mv')),/Can I reach the saved place.*Observed · local execution/)
  const trial=act(find('replay/decision'),'branch',{library:'missing'})
  assert.match(description(value(trial,'replay/update')),/Hypothetical.*refused/)
})

test('directed orthogonal routes end at real target ports and avoid an intervening task',()=>{
  const s={x:0,y:0,width:70,height:50},t={...s,x:200},block={...s,x:100}
  const clear=route(s,t,[s,t])
  assert.equal(clear.angle,0)
  assert.equal(clear.tip.x,163)
  const around=route(s,t,[s,t,block])
  assert.ok(Math.abs(around.tip.y)>25)
  assert.equal(route(t,s,[s,t]).angle,180)
  assert.equal(route(s,s,[s]),null)
  let count=0
  for(const frame of world.frames.values()){
    const c=fit(frame,{w:1058,h:622})
    const bounds=new Map(frame.sites.map(p=>[p,{...project(c,p),...box(c.k*frame.unit,!frame.parent,'Process',false)}]))
    for(const {a,b,edge} of frame.edges){
      assert.equal(b.ref,edge.to)
      const r=route(bounds.get(a),bounds.get(b),[...bounds.values()])
      assert.ok(r&&!/NaN|Infinity/.test(r.path))
      const points=r.path.slice(1).split('L').map(pair=>pair.split(' ').map(Number))
      for(let i=1;i<points.length;i++)assert.ok(points[i][0]===points[i-1][0]||points[i][1]===points[i-1][1])
      count++
    }
  }
  assert.equal(count,482)
  const size={w:390,h:245}
  const full=network(connections(world),new Set(world.frames.keys()),fit(world.root,size),size,new Map())
  assert.deepEqual(full.counts,[482,657])
})
