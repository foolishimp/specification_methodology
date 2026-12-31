import assert from 'node:assert/strict'
import {mkdirSync, writeFileSync, readFileSync} from 'node:fs'
import {join} from 'node:path'
import {hash, catalogue} from './inputs.mjs'
import {owner, reader, instances} from './harbour.mjs'
import {openHUD} from './hud.mjs'
import {status} from './policy.mjs'

function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value)
    for (const v of Object.values(value)) freeze(v)
  }
  return value
}
const data = freeze(catalogue())
const clocks = [300,360,420]
const ada = 'Ada', ben = 'Ben'
const denied = {status:'withheld'}
// A second execution drives the projection from the independently compiled Lean
// decisions. Reject a changed input or missing/extra answer at its exact position.
const reference = process.argv[3]
const load = file => JSON.parse(readFileSync(join(reference,file+'.json'),'utf8'))
const batch = reference && {queries:load('queries'), answers:load('lean')}
const queries = [], answers = []
function check(q, expected) {
  if (batch) assert.deepEqual(q,batch.queries[queries.length])
  const actual = batch ? batch.answers[queries.length] : status(q)
  assert.ok(['withheld','unknown','supported'].includes(actual))
  if (expected) assert.equal(actual,expected)
  queries.push(q)
  answers.push(actual)
  return actual
}
const ask = (time,branch='original') => ({revision:data.revision, subject:'terminal', role:'Receiver', time, branch,
                                          instanceId:instances[branch]})
function read(r, person, q) {
  return r.deliver(person, r.request(person,q), q)
}

function challengeTime() {
  const results = []
  for (const coverageAt of [300,420,null]) {
    const m = owner(data,{coverageAt})
    m.start('original')
    const r = reader(data.revision,m.prefix,check)
    r.grant(ada)
    r.grant(ben,{coverage:false})
    for (const time of clocks) {
      m.advance('original',time)
      r.time(time)
      const q = ask(time)
      const a = read(r,ada,q), b = read(r,ben,q)
      assert.equal(a.decision,coverageAt === 300 ? 'held' : 'unknown')
      assert.equal(b.decision,'unknown')
      for (const view of [a,b]) {
        assert.equal(view.receipt,time < 420 ? null : 360)
        assert.equal(view.kWh,time < 420 ? null : 30)
        assert.equal(view.regionalKWh,time === 300 ? null : time === 360 ? 30 : 60)
        assert.equal(view.distinct,time === 300 ? 0 : time === 360 ? 1 : 2)
      }
      const revisit = read(r,ada,{...q, retrospective:true})
      assert.equal(revisit.decision,coverageAt && time >= coverageAt ? 'held' : 'unknown')
      assert.equal(a.kind,'original')
      assert.equal(a.assessedAt,300)
      assert.equal(revisit.kind,'retrospective')
      assert.equal(revisit.aboutClose,300)
      assert.equal(revisit.assessedAt,time)
      if (time < 420) assert.equal(m.prefix('original',time).r7,undefined)
      assert.deepEqual(read(r,ada,q),a)
      results.push({coverageAt, time, original:a, retrospective:revisit,
                    restricted:b.decision})
    }
    assert.deepEqual(read(r,ada,ask(300)),results.at(-3).original)
  }
  return results
}

function lateAlternative() {
  const m = owner(data,{fastKnownAt:420})
  m.start('fast')
  const r = reader(data.revision,m.prefix,check)
  r.grant(ada,{branches:['fast']})
  for (const t of clocks) m.advance('fast',t)
  r.time(420)
  const q = ask(420,'fast')
  const original = read(r,ada,q), retrospective = read(r,ada,{...q,retrospective:true})
  assert.equal(original.decision,'unknown')
  assert.equal(original.receipt,120)
  assert.equal(retrospective.decision,'eligible')
  assert.equal(m.prefix('fast',300).r7,undefined)
  return {original,retrospective}
}

function compare() {
  const independentInput = freeze(catalogue())
  assert.notEqual(independentInput.nodes.r7,data.nodes.r7)
  const control = owner(independentInput), m = owner(data)
  for (const run of [control,m]) run.start('original')
  const r = reader(data.revision,m.prefix,check)
  r.grant(ada,{branches:['original','fast'],share:true})
  r.grant(ben,{coverage:false})
  const storage = new Map(), other = new Map()
  let a = openHUD(data,storage)
  const b = openHUD(data,other)
  const frames = []
  const view = (hud,person,id) => {
    const store = person === ada ? storage : other
    const before = JSON.stringify([...store])
    const answer = hud.paint(id,person,r)
    assert.equal(JSON.stringify([...store]),before)
    return answer
  }
  const at = time => {
    control.advance('original',time)
    m.advance('original',time)
    r.time(time)
    assert.deepEqual(m.snapshot('original'),control.snapshot('original'))
  }
  at(300)
  b.send({type:'pin'})
  const benPin = structuredClone(b.read().pins[0])
  const delayed = r.request(ben,b.question('B'))
  const benAtClose = view(b,ben,'B')
  assert.equal(benAtClose.status,'unknown')
  const untouched = JSON.stringify([...other])
  a.send({type:'split',id:'B',axis:'x'})
  a.send({type:'resize',path:'',ratio:0.42})
  a.send({type:'pin'})
  const pinned = structuredClone(a.read().pins[0])
  assert.equal(m.starts(),1)
  // Only this explicit owner command starts the hypothetical instance.
  m.start('fast')
  m.advance('fast',300)
  a.nav('A',{type:'branch',scenario:'fast'})
  a.nav('A',{type:'zoom',z:2})
  const before = structuredClone(a.read().space)
  const staleLocation = r.request(ada,a.question('A'))
  a.selectLinked(['A','B'],'cost')
  assert.deepEqual(r.deliver(ada,staleLocation,a.question('A')),denied)
  assert.deepEqual(view(a,ada,'B').focus,{chargeEligible:false})
  assert.deepEqual(view(a,ada,'A').focus,{chargeEligible:true})
  for (const id of ['A','B']) {
    const {visit,back} = a.pane(id)
    const prior = before.panes[id].nav
    assert.equal(visit.pick,'cost')
    for (const key of ['x','y','z','cases']) assert.deepEqual(visit[key],prior.visit[key])
    assert.deepEqual(back,prior.back)
  }
  assert.equal(view(a,ada,'A').decision,'eligible')
  assert.equal(view(a,ada,'B').decision,'held')
  assert.equal(view(a,ada,'A').regionalKWh,30)
  assert.equal(m.snapshot('fast').charges[0].cents,600)
  assert.deepEqual(read(r,ben,ask(300,'fast')),denied)
  assert.equal(JSON.stringify([...other]),untouched)
  assert.deepEqual(view(b,ben,'B'),benAtClose)
  for (const time of clocks) {
    if (time !== 300) {
      at(time)
      m.advance('fast',time)
      if (time === 360) assert.deepEqual(r.deliver(ben,delayed,b.question('B')),benAtClose)
      b.nav('B',{type:'seek',time})
      a.nav('A',{type:'seek',time})
      a.selectLinked(['A','B'],'gate')
      assert.deepEqual(view(a,ada,'B').focus,{readingKWh:null})
      assert.deepEqual(view(a,ada,'A').focus,{readingKWh:30})
    }
    const original = view(a,ada,'B'), alternative = view(a,ada,'A'), independent = view(b,ben,'B')
    assert.equal(original.time,300)
    assert.equal(alternative.time,time)
    assert.equal(independent.time,time)
    assert.equal(independent.branch,'original')
    assert.equal(independent.kWh,time < 420 ? null : 30)
    assert.equal(independent.decision,'unknown')
    assert.equal(independent.regionalKWh,time === 300 ? null : time === 360 ? 30 : 60)
    frames.push({time,original,alternative,independent})
    assert.deepEqual(m.snapshot('original'),control.snapshot('original'))
  }
  const otherBefore = JSON.stringify([...other])
  const split = structuredClone(a.read().space)
  const active = structuredClone(a.read().events[0])
  a.nav('A',{type:'back'})
  assert.equal(a.question('A').branch,'original')
  assert.deepEqual(a.pane('B'),split.panes.B.nav)
  a.send({type:'close',id:'A'})
  a.close()
  a = openHUD(data,storage)
  assert.equal(a.read().space.tree,'B')
  a.send({type:'restore',id:active.id})
  assert.deepEqual(a.read().space,split)
  assert.deepEqual(view(a,ada,'A'),frames.at(-1).alternative)
  a.send({type:'restore',id:pinned.id})
  assert.deepEqual(a.read().space,pinned.space)
  assert.equal(a.question('A').branch,'original')
  assert.equal(a.read().events.some(e => e.id === active.id),true)
  assert.deepEqual(b.read().pins,[benPin])
  assert.notDeepEqual(benPin.space,pinned.space)
  assert.equal(JSON.stringify([...other]),otherBefore)


  const q = ask(420)
  // A permitted Show resolves at the recipient, even when the sender can see more.
  assert.equal(read(r,ada,q).decision,'held')
  assert.deepEqual(r.deliver(ben,r.request(ada,q,ben),q),frames.at(-1).independent)
  const stale = r.request(ada,q), show = r.request(ada,q,ben), renewed = r.request(ada,q)
  const pendingBen = r.request(ben,q)
  r.revoke(ada)
  assert.deepEqual(r.deliver(ada,stale,q),denied)
  assert.deepEqual(r.deliver(ben,show,q),denied)
  assert.deepEqual(r.deliver(ben,pendingBen,q),frames.at(-1).independent)
  a.close()
  a = openHUD(data,storage)
  a.send({type:'restore',id:active.id})
  assert.deepEqual(view(a,ada,'A'),denied)
  assert.deepEqual(view(a,ada,'B'),denied)
  assert.deepEqual(view(b,ben,'B'),frames.at(-1).independent)
  assert.equal(r.withdraw(ada,ada),false)
  r.grant(ada)
  assert.deepEqual(r.deliver(ada,renewed,q),denied)
  assert.equal(read(r,ada,q).decision,'held')
  assert.deepEqual(view(a,ada,'A'),denied)
  assert.equal(JSON.stringify([...other]),otherBefore)
  const adaPrivate = JSON.stringify([...storage])
  const benAt420 = structuredClone(b.read().events[0])
  b.send({type:'restore',id:benPin.id})
  assert.deepEqual(view(b,ben,'B'),benAtClose)
  r.grant(ben,{coverage:true})
  assert.equal(view(b,ben,'B').decision,'held')
  b.send({type:'restore',id:benAt420.id})
  assert.equal(view(b,ben,'B').kWh,30)
  assert.equal(JSON.stringify([...storage]),adaPrivate)
  assert.deepEqual(a.read().pins,[pinned])
  r.time(431)
  assert.equal(r.duties()[0].missed,true)
  assert.equal(r.withdraw('custodian',ada),true)
  assert.equal(r.withdraw('custodian',ada),false)
  assert.deepEqual(r.duties(),[{actor:ada,opened:420,due:430,receipt:431,missed:true}])
  const main = m.snapshot('original'), plain = control.snapshot('original')
  assert.equal(m.starts(),2)
  assert.equal(control.starts(),1)
  assert.equal(main.work,3)
  assert.deepEqual(main.charges,[{at:300,cents:0}])
  assert.deepEqual(main,plain)
  const summary = {frames, original:main, alternative:m.snapshot('fast'),
    zeroReaderSHA256:hash(JSON.stringify(plain)), observedSHA256:hash(JSON.stringify(main)),
    privatePinCounts:[a.read().pins.length,b.read().pins.length],
    restoredSplit:split.tree, duties:r.duties()}
  a.close()
  b.close()
  return summary
}

function challengeDelivery() {
  const m = owner(data), r = reader(data.revision,m.prefix,check)
  m.start('original')
  for (const t of clocks) m.advance('original',t)
  r.grant(ada,{until:421, share:true})
  r.grant(ben)
  r.time(300)
  assert.deepEqual(read(r,ada,ask(420)),denied)
  r.time(420)
  const q = ask(420)
  for (const change of [{role:'Supplier'},{branch:'fast'},{instanceId:'other'},
                        {time:301},{revision:'other'},{branch:'constructor'}])
    assert.deepEqual(read(r,ada,{...q,...change}),denied)
  const swapped = r.request(ada,q)
  assert.deepEqual(r.deliver(ben,swapped,q),denied)
  assert.deepEqual(r.deliver(ada,swapped,ask(300)),denied)
  assert.deepEqual(r.deliver(ada,swapped,q),denied)
  const once = r.request(ada,q)
  assert.equal(r.deliver(ada,once,q).kWh,30)
  assert.deepEqual(r.deliver(ada,once,q),denied)
  const show = r.request(ada,q,ben), expiry = r.request(ada,q)
  r.revoke(ben)
  r.grant(ben)
  assert.deepEqual(r.deliver(ben,show,q),denied)
  r.time(421)
  assert.deepEqual(r.deliver(ada,expiry,q),denied)
  assert.equal(r.withdraw('custodian',ben),true)
  assert.equal(r.duties()[0].missed,false)
  assert.throws(() => r.time(420),/reversal/)
}

function challengePaths() {
  const scope = {principal:ada,subject:'terminal',role:'Receiver',revision:data.revision,instanceId:instances.original,
                 branch:'original'}
  const need = ['coverage','ledger','scan']
  const row = (label,t) => ({scope,label,observed:300,known:t,recorded:t})
  const timely = need.map(label => row(label,300))
  const probe = (rows, expected = 'unknown', cut = 300, current = true) =>
    check({scope,current,cut,need,rows},expected)
  probe(timely,'supported')
  probe(timely,'withheld',300,false)
  probe([], 'withheld',300,false)
  probe([])
  probe(timely.slice(0,2))
  probe(timely.toReversed())
  for (const delta of [{recorded:420},{known:299},{observed:301},{known:420},
        ...Object.keys(scope).map(k => ({scope:{...scope,[k]:'different'}}))]) {
    probe(timely.with(2,{...timely[2],...delta}))
  }
  for (const cut of clocks) for (const a of clocks) for (const b of clocks) for (const c of clocks) {
    const times = [a,b,c]
    probe(need.map((label,i) => row(label,times[i])),
          cut >= a && a >= b && b >= c ? 'supported' : 'unknown', cut)
  }
}

const evidence = {knowledge:challengeTime(), lateAlternative:lateAlternative(), comparison:compare()}
challengeDelivery()
challengePaths()
if (batch) {
  assert.equal(batch.queries.length,queries.length)
  assert.equal(batch.answers.length,queries.length)
}
const bytes = JSON.stringify(queries)
evidence.policy = {queries:queries.length, queriesSHA256:hash(bytes), answersSHA256:hash(JSON.stringify(answers))}
if (process.argv[2]) {
  mkdirSync(process.argv[2],{recursive:true})
  for (const [file,body] of Object.entries({queries,answers,evidence}))
    writeFileSync(join(process.argv[2],file+'.json'),JSON.stringify(body,null,file === 'evidence' ? 2 : 0)+'\n')
}
console.log('T-041 comparison passed', evidence.comparison.observedSHA256, evidence.policy.queries, 'queries')
