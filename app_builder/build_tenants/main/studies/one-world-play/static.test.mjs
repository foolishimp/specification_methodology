import test from 'node:test'
import assert from 'node:assert/strict'
import {createStudy} from './model.mjs'
test('actual static Builder answer is accepted without invented confirmation',()=>{
 const s=createStudy();s.builder('a');assert.equal(s.pane().answer.confirmed,null)
 assert.ok(s.scene().systems.nodes.length);assert.equal(s.pane().place.question.position,null)
 const edge=s.scene().systems.edges.find(e=>e.from==='builder@2/require');assert.ok(edge)
 s.follow('a',{...edge,id:edge.from+'-'+edge.to});assert.equal(s.pane().place.selection,edge.to)
 s.act({type:'back',pane:'a'});assert.equal(s.pane().place.selection,'builder@2/require');assert.deepEqual(s.commandLog,[])
})
