import test from 'node:test'
import assert from 'node:assert/strict'
import {bindCanvas} from './input.mjs'

function fixture(){
  const el=new EventTarget(),host=new EventTarget(),calls=[]
  el.getBoundingClientRect=()=>({left:20,top:30,width:400,height:300})
  const current={preference:'auto',busy:()=>false,cancel:()=>calls.push('cancel'),
    pinch:(a,b,k)=>calls.push({a,b,k}),wheel:(e,p,kind,g)=>calls.push({kind,g,p})}
  const off=bindCanvas(el,{current},host)
  const emit=(name,fields={},target=el)=>{
    const e=new Event(name,{cancelable:true})
    for(const [key,value] of Object.entries(fields))Object.defineProperty(e,key,{value})
    target.dispatchEvent(e)
    return e.defaultPrevented
  }
  return {emit,host,calls,current,off}
}
test('wheel button suppresses native actions only on canvas and cleans up on blur',()=>{
  const {emit,host,calls,off}=fixture()
  for(const name of ['mousedown','auxclick']){
    assert.ok(emit(name,{button:1}))
    assert.ok(!emit(name,{button:0}))
    assert.ok(!emit(name,{button:1},host))
  }
  emit('blur',{},host)
  assert.deepEqual(calls,['cancel'])
  off()
  assert.ok(!emit('wheel',{deltaY:100}))
})
test('pixel momentum stays pan, discrete bursts retain origin across delayed frames, overrides and shortcuts',()=>{
  const {emit,calls,current}=fixture()
  const wheel=(deltaY,timeStamp,opts={})=>emit('wheel',{deltaY,timeStamp,...opts})
  for(const [i,delta] of [-100,-150,-200].entries())assert.ok(wheel(delta,i*350))
  assert.ok(calls.every(x=>x.kind==='zoom'&&x.g===calls[0].g))
  wheel(2.5,1500);wheel(100,1510);wheel(1,1520,{deltaX:3})
  assert.ok(calls.slice(3).every(x=>x.kind==='pan'))
  wheel(1,1600,{deltaMode:1})
  assert.equal(calls.at(-1).kind,'zoom')
  current.preference='mouse'
  wheel(-1,1700)
  assert.equal(calls.at(-1).kind,'zoom')
  current.preference='trackpad'
  wheel(100,1800)
  assert.equal(calls.at(-1).kind,'pan')
  wheel(2,1810,{ctrlKey:true})
  assert.equal(calls.at(-1).kind,'pinch')
  assert.ok(!wheel(100,1820,{metaKey:true}))
})
test('Safari cumulative pinch uses last pointer, moves centroid, rejects duplicate wheel stream and ends on blur',()=>{
  const {emit,calls,host}=fixture()
  emit('pointermove',{clientX:250,clientY:150})
  assert.ok(emit('gesturestart',{scale:1}))
  assert.ok(emit('gesturechange',{scale:1.5}))
  assert.ok(emit('wheel',{ctrlKey:true,deltaY:-40}))
  emit('gesturechange',{scale:3,clientX:260,clientY:180})
  assert.deepEqual(calls,[{a:{x:30,y:-30},b:{x:30,y:-30},k:1.5},
    {a:{x:30,y:-30},b:{x:40,y:0},k:2}])
  assert.ok(emit('gestureend',{scale:3}))
  emit('gesturestart',{scale:1})
  emit('blur',{},host)
  emit('wheel',{deltaY:20})
  assert.equal(calls.at(-1).kind,'pan')
})

import {scrollPreference,wheelFactor} from './input.mjs'
test('scroll preference is validated and independent of visit storage',()=>{
  const store=new Map([['visit','unchanged']])
  const host={localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}}
  const read=()=>scrollPreference(undefined,host)
  assert.equal(read(),'auto')
  for(const value of ['mouse','trackpad','auto']){
    scrollPreference(value,host)
    assert.equal(read(),value)
  }
  assert.equal(store.get('visit'),'unchanged')
  host.localStorage.getItem=()=> 'invalid'
  assert.equal(read(),'auto')
  const blocked={get localStorage(){throw Error('denied')}}
  assert.equal(scrollPreference(undefined,blocked),'auto')
  assert.equal(scrollPreference('mouse',blocked),'mouse')
})
test('fine Mouse steps zoom progressively and reversibly, preserving pinch and normal detents',()=>{
  const zoom=d=>wheelFactor(-d,'zoom','mouse')
  assert.ok(zoom(4.0002)>1.07&&zoom(4.0002)<1.15)
  let prior=1
  for(const d of [.01,.1,1,4.0002,10,40,80,99,100,120,1e8]){
    assert.ok(zoom(d)>prior&&zoom(d)<5)
    assert.ok(Math.abs(zoom(d)*zoom(-d)-1)<1e-10)
    prior=zoom(d)
  }
  for(const d of [100,120])assert.equal(zoom(d),Math.exp(d*.00235))
  assert.equal(wheelFactor(-4,'pinch','mouse'),Math.exp(4*.009))
})
