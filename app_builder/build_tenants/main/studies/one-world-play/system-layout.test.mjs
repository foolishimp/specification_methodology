import test from 'node:test'
import assert from 'node:assert/strict'
import {systemLayout} from './system-layout.mjs'
test('both cameras fit every local block without overlap at phone and split widths',()=>{
 for(const width of [290,350,580,640,1200])for(const iso of [false,true])for(const count of [1,3,4,7]){
  const g=systemLayout(Array.from({length:count},(_,i)=>({id:String(i)})),width,iso)
  for(const n of g.nodes){assert.ok(n.x>=0&&n.x+n.width+n.face<=width);assert.ok(n.y-n.face*.577>=0);assert.ok(n.y+n.height<=g.height)}
  for(const a of g.nodes)for(const b of g.nodes)if(a.index<b.index)assert.ok(a.x+a.width+a.face<=b.x||b.x+b.width+b.face<=a.x||a.y+a.height<=b.y-b.face*.577||b.y+b.height<=a.y-a.face*.577)
 }
})
