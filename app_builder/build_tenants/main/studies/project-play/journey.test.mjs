import test from 'node:test'
import assert from 'node:assert/strict'
import {createStudy} from '../one-world-play/model.mjs'
import {openCatalogue, runTrade, projects, simulations} from './session.mjs'
import {linksAt} from './visits.mjs'

function original(selection) {
  const s = createStudy()
  s.predict('Skip'); s.setRole('a','record'); s.seek('a',1352)
  s.act({type:'select',pane:'a',selection,focus:'a-producer'})
  const before = s.pane().place.selection
  assert.equal(s.producer('a'),true)
  const after = s.pane().place.selection
  s.act({type:'back',pane:'a'})
  assert.ok(s.invariant())
  return [before, after, s.pane().place.selection, s.commandLog]
}

test('frozen original, matched control and counterexample', () => {
  assert.deepEqual(original('start'),['start','R@3','start',[]])
  assert.deepEqual(original('P.in'),['P.in','R@3','start',[]])
})

function inspect(s, id, target) {
  const before = structuredClone(s.pane(id).place)
  const choice = s.menu(id).options.find(o=>o.link.to===target)
  assert.ok(choice, 'permitted choice to '+target)
  assert.equal(s.follow(id,choice.key),true)
  assert.equal(s.pane(id).place.selection,target)
  return before
}

test('P&L and owner-only records have no producer, failure leaves the exact visit intact', () => {
  const s=runTrade()
  assert.equal(s.pane('a').place.question.position,1352)
  s.select('a','start')
  const other=s.menu('a').options[0].key
  for (const id of ['P.in','R.in','close','calculated','desk']) {
    s.select('a',id)
    const before=structuredClone(s.pane('a'))
    assert.equal(s.menu('a').kind,'none')
    assert.equal(s.follow('a',other),false)
    assert.deepEqual(s.pane('a'),before)
  }
  assert.deepEqual(s.commands,[])
})

test('one producer and a nested system path restore the exact visit one step at a time', () => {
  const beforeRuns=simulations()
  const s=runTrade()
  s.select('a','start')
  const trail=['R@3','valuation@3','calculation@1'].map(target=>inspect(s,'a',target))
  assert.equal(s.menu('a').kind,'none')
  for(const place of trail.reverse()) {
    s.back('a')
    assert.deepEqual(s.pane('a').place,place)
  }
  assert.equal(s.pane('a').place.selection,'start')
  assert.deepEqual(s.commands,[])
  assert.equal(simulations(),beforeRuns+1)
})

test('Builder decisions and their evidence use actual descriptive links only', () => {
  const beforeRuns=simulations()
  const s=openCatalogue('builder@2/activation')
  assert.equal(s.menu('a').kind,'many')
  assert.ok(s.menu('a').options.every(o=>o.link.type==='descriptive'))
  const start=inspect(s,'a','builder@2/require')
  assert.equal(s.menu('a').options[0].link.label,'tested by')
  const rule=inspect(s,'a','builder-computation@2/check')
  s.back('a'); assert.deepEqual(s.pane('a').place,rule)
  s.back('a'); assert.deepEqual(s.pane('a').place,start)
  assert.deepEqual(s.commands,[])
  assert.equal(simulations(),beforeRuns)
})

test('every declared catalogue item opens on its exact revision without simulation', () => {
  const beforeRuns=simulations()
  let count=0
  for(const model of projects.models) for (const item of model.items) {
    const subject=model.id+'@'+model.revision+'/'+item.id
    const s=openCatalogue(subject)
    assert.equal(s.pane('a').place.selection,subject)
    assert.equal(simulations(),beforeRuns)
    for(const option of s.menu('a').options) {
      const place=inspect(s,'a',option.link.to)
      s.back('a')
      assert.deepEqual(s.pane('a').place,place)
      count++
    }
  }
  assert.ok(count>30)
  assert.throws(()=>openCatalogue('builder@1/require'))
})

test('a second visit, a later read, a restart and revocation invalidate old choices', () => {
  const s=runTrade()
  s.select('a','start')
  const key=s.menu('a').options[0].key
  s.split()
  const first=structuredClone(s.pane('a').place)
  assert.equal(s.follow('b',key),false)
  s.seek('b',1320)
  assert.deepEqual(s.pane('a').place,first)
  s.seek('a',1328); s.seek('a',1352)
  assert.equal(s.follow('a',key),false)
  const again=runTrade()
  again.select('a','start')
  assert.equal(again.follow('a',key),false)
  const last=s.menu('a').options[0].key
  s.close()
  assert.equal(s.menu('a').kind,'none')
  assert.equal(s.follow('a',last),false)
  assert.equal(s.pane('a').answer,null)
  assert.equal(s.pane('b').answer,null)
  assert.deepEqual(s.commands,[])
})

test('the controller sees no later receipt at close, and authority cannot be inferred from a label', () => {
  const s=runTrade('controller',1320)
  assert.ok(s.pane('a').answer.facts.some(f=>f.id==='P.in'))
  assert.ok(!s.pane('a').answer.facts.some(f=>f.id==='R.in'))
  assert.equal(s.select('a','start'),false)
  s.seek('a',1352)
  assert.equal(s.select('a','R.in'),true)
  assert.equal(s.menu('a').kind,'none')
})

test('a modified view copy cannot insert a new producer or change a session selection', () => {
  const s=runTrade()
  assert.equal(s.pane('a').place.selection,'close')
  assert.ok(s.select('a','P.in'))
  const copy=s.pane('a')
  copy.answer.relations.push({event:'P.in',from:'P@3',type:'producer',to:'desk@1'})
  copy.place.selection='start'
  assert.deepEqual(s.support('a'),['start'])
  assert.equal(s.menu('a').kind,'none')
  assert.equal(s.pane('a').place.selection,'P.in')
})

test('two permitted producer roots require a choice, even when an orphan is first', () => {
  const s=runTrade()
  s.select('a','start')
  const p=structuredClone(s.pane('a'))
  const example=p.answer.relations.find(e=>e.type==='producer')
  p.answer.relations.unshift({...example,from:'other@1'}, {...example,event:'orphan',from:'hidden@1'})
  assert.deepEqual(linksAt(p).map(x=>x.to),['other@1','R@3'])
  p.answer.relations.reverse()
  assert.deepEqual(linksAt(p).map(x=>x.to),['R@3','other@1'])
  s.reader('a','controller')
  assert.deepEqual(s.support('a'),[])
})

test('closing and reopening a second view invalidates its links without moving A', () => {
  const beforeRuns=simulations()
  const s=runTrade()
  s.select('a','start')
  assert.deepEqual(s.support('a'),['start'])
  const initial=structuredClone(s.pane('a').place)
  const peer=s.split()
  const old=s.menu(peer).options[0].key
  assert.equal(s.unsplit(peer),true)
  assert.equal(s.pane(peer),undefined)
  const next=s.split()
  assert.notEqual(peer,next)
  assert.equal(s.follow(next,old),false)
  assert.deepEqual(s.pane('a').place,initial)
  assert.equal(simulations(),beforeRuns+1)
  assert.deepEqual(s.commands,[])
})

test('replay of unchanged and corrected visits preserves all places and command order', () => {
  function trace() {
    const s=runTrade()
    const snapshots=[]
    for (const id of ['P.in','start']) {
      s.select('a',id)
      const key=s.menu('a').options[0]?.key
      const moved=s.follow('a',key)
      snapshots.push([moved,s.pane('a').place,s.pane('a').back,s.commands])
      if(moved) s.back('a')
      snapshots.push([s.pane('a').place,s.pane('a').back,s.commands])
    }
    return snapshots
  }
  assert.deepEqual(trace(),trace())
})
