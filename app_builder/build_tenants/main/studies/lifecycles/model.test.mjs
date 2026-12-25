import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cases, build, atTime, circuit, view, zoomAt, ticks, byId, fit, project} from './model.mjs'

test('an amendment spawns two parallel work orders with one revision and mark',()=>{
  const run = build(cases[0])
  const before = JSON.stringify(run)
  const rows = atTime(run,17*60)
  const row = id => byId(rows,id)
  assert.deepEqual(row('p2').needs,['t2','m2'])
  assert.deepEqual(row('r2').needs,row('p2').needs)
  assert.equal(row('p2').start,row('t2').start)
  assert.equal(row('p2').start,row('r2').start)
  assert.deepEqual(row('p3').needs,['t2','m3'])
  assert.equal(row('p3').value,'+$375.00')
  assert.equal(row('p1').value,'+$140.00')
  assert.equal(JSON.stringify(run),before)
})

test('the gate knows only completed inputs at the chosen instant',()=>{
  const run=build(cases[0])
  const rows=atTime(run,1020)
  assert.equal(byId(rows,'gate').ready,false)
  assert.equal(byId(rows,'r3').value,undefined)
  assert.equal(byId(rows,'r3').orderRef,'WO-G7-R3')
  assert.equal(byId(rows,'r3').output,undefined)
  assert.equal(byId(rows,'r3').end,undefined)
  assert.equal(byId(rows,'post'),undefined)
  assert.deepEqual(byId(rows,'gate').missing,['r3'])
  assert.equal(byId(atTime(run,1051),'gate').ready,false)
  const unlocked=atTime(run,1052)
  assert.deepEqual(byId(unlocked,'r3').output,{ref:'G7·R3',at:1052,orderRef:'WO-G7-R3'})
  assert.equal(byId(unlocked,'gate').ready,true)
  assert.equal(byId(unlocked,'post').ready,false)
  assert.equal(byId(atTime(run,1110),'post').value,'+$375.00')
  assert.equal(byId(atTime(run,954),'m3'),undefined)
})

test('pivot preserves the particular objects and the reused second trade revision',()=>{
  for (const item of cases) {
    const run=build(item)
    for(const t of run.stops) {
      const rows=atTime(run,t)
      assert.equal(new Set(rows.map(x=>x.ref)).size,rows.length)
      for(const row of rows) {
        assert.ok(row.ref.includes(item.id))
        const graph=circuit(rows,row.cycle)
        assert.ok(graph.nodes.includes(row))
        for(const edge of graph.edges){
          assert.ok(edge.to.needs.includes(edge.from.id))
          assert.equal(edge.delivered,edge.from.ready)
        }
        if(!row.ready) for (const key of ['value','result','end']) assert.equal(row[key],undefined)
      }
    }
    const rows=atTime(run,1110)
    const third=circuit(rows,3)
    assert.ok(third.nodes.includes(byId(rows,'t2')))
    assert.ok(!third.nodes.includes(byId(rows,'p2')))
    assert.equal(third.edges.filter(x=>x.to.id==='gate').length,3)
    assert.equal(byId(rows,'gate').end,Math.max(1020,byId(rows,'r3').end,byId(rows,'p3').end))
  }
})

test('open axis, anchored zoom and bounded rendering independent of the run',()=>{
  for(const centre of [-50000000, 920, 98765432]) for(const span of [20,680,1440,9000,43200]) {
    const from=view(centre,span)
    const anchor=.323
    const to=zoomAt(from,.68,anchor)
    const t=from.centre+(anchor-.5)*from.span
    assert.ok(Math.abs(project(t,to)-anchor)<1e-7)
    assert.ok(ticks(to,1000).length<32)
  }
  assert.ok(project(1020,fit)>0 && project(1020,fit)<1)
})

test('B-007 F7 · removing or adding a prerequisite changes both views and ledger eligibility',()=>{
  const original=build(cases[0])
  byId(original.entries,'gate').needs=['bell','p3']
  assert.equal(byId(atTime(original,1030),'gate').end,1020)
  assert.equal(byId(atTime(original,1030),'post').start,1020)
  byId(original.entries,'gate').needs.push('absent')
  const held=atTime(original,1110)
  assert.deepEqual(byId(held,'gate').missing,['absent'])
  assert.equal(byId(held,'gate').ready,false)
  assert.equal(byId(held,'post'),undefined)
  const noPnl=atTime(build({...cases[0],needs:['bell','r3'],pnl:null}),1110)
  assert.equal(byId(noPnl,'gate').ready,true)
  assert.equal(byId(noPnl,'post'),undefined)
  for(const risk of [null,undefined,Infinity]){
    const stalled=build({...cases[0],risk})
    assert.ok(stalled.stops.every(Number.isFinite))
    const rows=atTime(stalled,1110)
    assert.equal(byId(rows,'r3').ready,false)
    assert.equal(byId(rows,'r3').output,undefined)
    assert.equal(byId(rows,'gate').ready,false)
    assert.equal(byId(rows,'post'),undefined)
  }
})
test('a hard close never becomes eligible because of a late receipt',()=>{
  const rows=atTime(build({...cases[0],policy:'cutoff'}),1110)
  assert.equal(byId(rows,'r3').ready,true)
  assert.equal(byId(rows,'gate').decision,'excluded')
  assert.equal(byId(rows,'post'),undefined)
  assert.equal(byId(atTime(build({...cases[0],policy:'cutoff',risk:1020}),1020),'gate').ready,true)
})
