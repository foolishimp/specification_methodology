import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {cameraStep, initial, transition, pathOf} from '../navigation-calculus-5/navigation.mjs'
import {changeMode} from '../navigation-calculus-5/detail.mjs'
import {atlas} from '../navigation-calculus-5/geometry.mjs'
import {createHistory, historyKey} from './history.mjs'

function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value)
    for (const child of Object.values(value)) freeze(child)
  }
  return value
}

function catalogue() {
  try {
    return readFileSync(new URL('../../dist/multiverse-lab/self-build/world/dataset.json',import.meta.url))
  } catch (e) {
    if (e.code !== 'ENOENT') throw e
    const file = fileURLToPath(new URL('../self-build/05-offline/Multiverse.zip',import.meta.url))
    return execFileSync('unzip',['-p',file,'Multiverse/world/dataset.json'],{maxBuffer:2 ** 21})
  }
}

const bytes = catalogue()
assert.equal(createHash('sha256').update(bytes).digest('hex'),'3e11d404ecaeda4a3d09c479997eceaef50c286116c51e32abbc4fdefad39422')
const d = freeze(JSON.parse(bytes))
const key = 'multiverse.viewport-history.v1.' + d.revision
const backup = key + '.damaged'

// Deterministic storage and lifecycle, with the actual controller and native
// catalogue. Drive one stable callback even across synchronous transitions.
function browser(text = null) {
  const pending = new Set()
  const host = Object.assign(new EventTarget(), {
    document:new EventTarget(), text, damaged:null, extra:new Map(), pending, writes:[], access:[],
    localStorage:{
      get length() {
        return host.extra.size + Number(host.text !== null) + Number(host.damaged !== null)
      },
      getItem(name) {
        host.access.push(['get',name])
        if (name === backup) return host.damaged
        return name === key ? host.text : host.extra.get(name) ?? null
      },
      setItem(name,value) {
        host.access.push(['set',name])
        host.writes.push(value.length)
        if (name === backup) {
          host.damaged = value
          return
        }
        if (name === key) host.text = value
        else host.extra.set(name,value)
      }
    },
    setTimeout(fn,ms) {
      assert.ok(ms > 0)
      pending.add(fn)
      return fn
    },
    clearTimeout:fn => pending.delete(fn),
    idle() {
      for (const fn of [...pending]) fn()
    }
  })
  return host
}

function open(host = browser()) {
  const {getSnapshot:read, mount, subscribe, flush} = createHistory(d,host)
  const {act} = read()
  const nav = (id,action) => act({type:'nav',id,action})
  const pane = id => read().space.panes[id]
  const latest = () => read().events[0]
  const pan = (gesture,x,path = [],z = 1,id = 'A') => nav(id,{type:'pan',path,x,y:0,z,gesture})
  return {host,read,mount,subscribe,flush,act,nav,pane,latest,pan}
}

test('native atlas and terminal with no fabricated history, synchronous focus, optional current pin', () => {
  const {read,host,act,subscribe,pane,nav} = open()
  assert.equal(historyKey(d),key)
  assert.equal(read().warning,'')
  assert.equal(read().space.active,'A')
  assert.deepEqual(read().space.tree,{axis:'x',ratio:0.5,a:'A',b:'B'})
  assert.deepEqual(pane('A').nav,initial(d))
  assert.deepEqual(pane('B').nav,transition(d,initial(d),{type:'find',id:'terminal'}))
  assert.equal(pane('B').drawing,'Terrain')
  assert.equal(pane('A').prefs.mini,'closed')
  assert.deepEqual(read().events,[])
  assert.deepEqual(read().pins,[])
  let renders = 0
  const off = subscribe(() => renders++)
  const before = freeze(read())
  act({type:'focus',id:'A'})
  nav('A',{type:'back'})
  nav('A',{type:'overlay',value:'Structure'})
  nav('B',{type:'seek',time:300})
  act({type:'view',id:'A',patch:{drawing:'Terrain'}})
  act({type:'resize',path:'',ratio:0.5})
  assert.equal(read(),before)
  assert.equal(host.writes.length,0)
  act({type:'focus',id:'B'})
  assert.equal(renders,1)
  off()
  assert.equal(open(host).read().space.active,'B')
  assert.equal(read().events.length,0)
  act({type:'pin'})
  const pin = read().pins[0]
  assert.deepEqual(pin,{...read().events[0],label:''})
  assert.equal(pin.space.active,'B')
  act({type:'focus',id:'A'})
  act({type:'pin'})
  assert.equal(read().pins[0].space.active,'A')
  assert.equal(read().events[1].space.active,'B')
  assert.equal(read().pins[1],pin)
  act({type:'pin'})
  assert.equal(read().pins.length,2)
  assert.equal(read().act,act)
  assert.equal(renders,1)
  assert.equal(read().epoch,0)
})

test('mount records the opening once, first close and recall retain both workspaces', () => {
  const {host,mount,read,act,latest} = open()
  const opening = freeze(read().space)
  assert.equal(host.writes.length,0)
  const cleanup = mount()
  const first = freeze(latest())
  assert.deepEqual(read().events,[{id:'1',at:first.at,kind:'Layout',title:'Opened workspace',space:opening}])
  cleanup()
  const unmount = mount()
  assert.equal(host.writes.length,1)
  act({type:'close',id:'A'})
  const closed = latest()
  assert.equal(closed.space.tree,'B')
  assert.equal(closed.space.active,'B')
  assert.deepEqual(read().events,[closed,first])
  act({type:'pin',id:first.id})
  assert.deepEqual(read().pins,[{...first,label:''}])
  act({type:'label',id:first.id,label:'Pair'})
  unmount()
  const writes = host.writes.length
  const again = open(host)
  const finish = again.mount()
  assert.equal(host.writes.length,writes)
  assert.deepEqual(again.read().pins,[{...first,label:'Pair'}])
  again.act({type:'restore',id:first.id})
  assert.deepEqual(again.read().space,opening)
  assert.deepEqual(again.read().events,[again.latest(),closed,first])
  assert.equal(again.latest().id,'3')
  finish()
})

test('legacy focus survives opening and a first drag coalesces separately', () => {
  const legacy = open()
  legacy.act({type:'focus',id:'B'})
  const {mount,read,act,host,pan,latest} = open(legacy.host)
  const cleanup = mount()
  const first = freeze(latest())
  assert.equal(first.space.active,'B')
  act({type:'pin'})
  assert.deepEqual(read().events,[first])
  const gesture = {}
  for (const x of [2,4,6]) pan(gesture,x,[],1,'B')
  assert.deepEqual(read().events,[latest(),first])
  assert.equal(latest().space.panes.B.nav.visit.x,6)
  cleanup()
  assert.deepEqual(open(host).read().events,read().events)
})

test('nested tree, independent split at selection, bounded resize and close, no stale pane identity', () => {
  const {read,pane,act,nav,host} = open()
  act({type:'close',id:'A'})
  const one = freeze(read())
  act({type:'close',id:'B'})
  assert.equal(read(),one)
  nav('B',{type:'branch',scenario:'fast'})
  nav('B',{type:'select',pick:'gate'})
  act({type:'split',id:'B',axis:'y'})
  assert.equal(read().space.active,'A')
  assert.deepEqual(pane('A'),pane('B'))
  assert.notEqual(pane('A').nav,pane('B').nav)
  freeze(read())
  nav('A',{type:'back'})
  assert.equal(pane('A').nav.visit.pick,null)
  assert.equal(pane('B').nav.visit.pick,'gate')
  act({type:'split',id:'A',axis:'x'})
  act({type:'split',id:'C',axis:'y'})
  act({type:'resize',path:'',ratio:0.39})
  act({type:'resize',path:'b',ratio:0.18})
  act({type:'resize',path:'bb',ratio:0.82})
  const four = freeze(read())
  assert.deepEqual(four.space.tree,{axis:'y',ratio:0.39,a:'B',
    b:{axis:'x',ratio:0.18,a:'A',b:{axis:'y',ratio:0.82,a:'C',b:'D'}}})
  assert.equal(four.space.active,'D')
  for (const msg of [
    {type:'split',id:'A',axis:'x'}, {type:'resize',path:'',ratio:0.17},
    {type:'resize',path:'bb',ratio:NaN}, {type:'resize',path:'a',ratio:0.7},
    {type:'focus',id:'__proto__'}, {type:'restore',id:'zzz'},
    {type:'nav',id:'B',action:{type:'seek',time:-1}},
    {type:'view',id:'B',patch:{preference:'device'}}, {type:'command'}
  ]) act(msg)
  assert.equal(read(),four)
  assert.deepEqual(open(host).read().space,four.space)
  act({type:'close',id:'C'})
  assert.equal(read().space.tree.b.b,'D')
  assert.equal(read().space.active,'D')
  act({type:'split',id:'B',axis:'x'})
  assert.deepEqual(pane('C'),pane('B'))
  assert.notDeepEqual(pane('C'),four.space.panes.C)
})

test('categorised whole workspaces, chronological recall and native Back after restart', () => {
  const {read,act,nav,latest,host,pane} = open()
  nav('B',{type:'seek',time:360})
  assert.match(latest().title,/12:06:00/)
  nav('B',{type:'branch',scenario:'queue'})
  assert.equal(latest().kind,'Simulation')
  nav('B',{type:'overlay',value:'Cost'})
  assert.equal(latest().kind,'Investigation')
  const prefs = changeMode(atlas(d),pane('B').nav.visit,pane('B').prefs,'Hold')
  act({type:'view',id:'B',patch:{drawing:'Operations',prefs,preference:'mouse'}})
  assert.equal(latest().kind,'Representation')
  prefs.held.length = 0
  assert.ok(pane('B').prefs.held.length > 0)
  nav('B',{type:'follow',id:'terminal#0'})
  assert.equal(latest().kind,'Navigation')
  nav('B',{type:'keep'})
  nav('A',{type:'find',id:'payable'})
  nav('A',{type:'seek',asOf:955})
  nav('A',{type:'pivot',view:'list'})
  const target = freeze(latest())
  assert.equal(read().events.length,9)
  nav('A',{type:'inspect'})
  nav('A',{type:'inspect'})
  const later = freeze(latest())
  act({type:'close',id:'B'})
  const after = read().events
  act({type:'restore',id:target.id})
  assert.equal(read().epoch,1)
  assert.equal(latest().kind,'Layout')
  assert.deepEqual(read().events.slice(1),after)
  assert.deepEqual(read().space,target.space)
  const reopened = open(host)
  assert.equal(reopened.read().warning,'')
  assert.deepEqual(reopened.read().space,target.space)
  assert.equal(reopened.read().epoch,0)
  reopened.nav('B',{type:'back'})
  const v = reopened.pane('B').nav.visit
  assert.equal(v.surface,'terminal')
  assert.equal(v.overlay,'Cost')
  assert.equal(v.cases['handover@1'].scenario,'queue')
  assert.equal(v.cases['handover@1'].time,360)
  assert.deepEqual(reopened.pane('A'),target.space.panes.A)
  reopened.act({type:'restore',id:later.id})
  assert.deepEqual(reopened.read().space,later.space)
  assert.deepEqual(open(host).read().space,later.space)
})

test('one drag across multiple regions keeps the true Back origin and never mutates a snapshot or gesture', () => {
  const {host,act,nav,pane,read,latest} = open()
  const start = freeze(pane('A').nav)
  const gesture = freeze({kind:'pan',unserializable:1n})
  let expected = start
  const scratch = {}
  for (const [i,name] of ['atlas','harbour','terminal','atlas'].entries()) {
    const action = {type:'pan',x:10+i,y:20,z:1.5,path:structuredClone(pathOf(d,name)),gesture}
    const previous = freeze(read())
    const earlier = previous.events[0] && structuredClone(previous.events[0])
    expected = cameraStep(d,expected,{...action,path:structuredClone(action.path)},scratch)
    nav('A',action)
    action.path.length = 0
    assert.deepEqual(pane('A').nav,expected)
    if (earlier) {
      assert.deepEqual(previous.events[0],earlier)
      assert.equal(latest().id,earlier.id)
    }
    assert.equal(read().events.length,1)
    assert.equal(host.writes.length,0)
  }
  assert.deepEqual(expected.back,[start.visit])
  act({type:'pin'})
  assert.equal(host.writes.length,1)
  assert.equal(host.pending.size,0)
  assert.ok(!host.text.includes('gesture'))
  const reopened = open(host)
  assert.deepEqual(reopened.pane('A').nav,expected)
  reopened.nav('A',{type:'back'})
  assert.deepEqual(reopened.pane('A').nav,start)
})

test('native tokens delimit zoom bursts independently of the write debounce and pane', () => {
  const {host,read,latest,pan} = open()
  const wheel = {kind:'zoom'}
  for (let i=1; i<=240; i++) pan(wheel,0,[],1+i/240)
  assert.equal(host.pending.size,1)
  assert.equal(host.writes.length,0)
  assert.equal(read().events.length,1)
  assert.match(latest().title,/Zoom/)
  const id = latest().id
  host.idle()
  assert.equal(host.writes.length,1)
  assert.equal(open(host).pane('A').nav.visit.z,2)
  pan(wheel,0,[],2.2)
  assert.equal(latest().id,id)
  pan({},0,[],2.3)
  assert.notEqual(latest().id,id)
  pan(wheel,0,[],2.4)
  pan(wheel,0,pathOf(d,'terminal'),2,'B')
  assert.equal(read().events.length,4)
  assert.deepEqual(read().events.map(e => e.space.panes.A.nav.visit.z),[2.4,2.4,2.3,2.2])
  host.idle()
  assert.equal(host.writes.length,2)
  assert.deepEqual(open(host).read().space,read().space)
})

test('pin, focus, restore and new token form barriers even before the pending write', () => {
  const {read,host,pan,act,latest} = open()
  const g = {}
  pan(g,1)
  const first = freeze(latest())
  act({type:'pin',id:first.id})
  pan(g,2)
  const second = freeze(latest())
  act({type:'focus',id:'B'})
  assert.equal(latest(),second)
  pan(g,3)
  const third = freeze(latest())
  act({type:'restore',id:first.id})
  const returned = freeze(latest())
  pan(g,4,pathOf(d,'terminal'))
  pan(g,5,pathOf(d,'terminal'))
  host.idle()
  assert.equal(read().events.length,5)
  assert.deepEqual(read().events.slice(1),[returned,third,second,first])
  assert.deepEqual(read().pins,[{...first,label:''}])
  assert.equal(read().epoch,1)
  assert.equal(read().space.panes.A.nav.back[0].x,1)
  assert.deepEqual(open(host).read().events,read().events)
})

test('pagehide, hiding and unmount flush the final camera synchronously without duplicate writes', () => {
  const {mount,host,pan,read} = open()
  const unmount = mount()
  const gesture = {}
  pan(gesture,0.5)
  pan(gesture,1)
  assert.deepEqual(read().events.map(e => e.id),['2','1'])
  host.dispatchEvent(new Event('pagehide'))
  assert.equal(open(host).pane('A').nav.visit.x,1)
  host.document.hidden = true
  pan({},2)
  host.document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(open(host).pane('A').nav.visit.x,2)
  pan({},3)
  unmount()
  host.dispatchEvent(new Event('pagehide'))
  host.idle()
  assert.equal(open(host).pane('A').nav.visit.x,3)
  assert.equal(host.writes.length,4)
  assert.equal(host.pending.size,0)
})

test('90 pan bursts retain eight earlier layouts, including a gap for an independently pinned pan', () => {
  const {host,read,mount,act,pan,latest} = open()
  const finish = mount()
  const first = latest()
  act({type:'pin'})
  for (let i=1; i<=9; i++) {
    act({type:'resize',path:'',ratio:0.2+i/20})
    if (i === 2) {
      pan({},-1)
      act({type:'pin'})
    }
  }
  const middle = read().pins[0]
  assert.equal(middle.id,'4')
  const layouts = read().events.filter(e => e.kind === 'Layout').slice(0,8)
  const recent = []
  for (let i=1; i<=90; i++) {
    pan({},i)
    recent.unshift(latest())
  }
  finish()
  const expected = [...recent.slice(0,72),...layouts]
  assert.deepEqual(read().events.map(e => e.id),expected.map(e => e.id))
  const again = open(host)
  assert.equal(again.read().warning,'')
  assert.deepEqual(again.read().events,expected)
  for (const target of [layouts.at(-1),middle,first,layouts[0],recent[0]]) {
    const prior = again.latest()
    again.act({type:'restore',id:target.id})
    assert.deepEqual(again.read().space,target.space)
    assert.equal(again.read().events.length,80)
    assert.equal(again.latest().kind,'Layout')
    assert.equal(again.read().events[1],prior)
  }
  assert.deepEqual(open(host).read().events,again.read().events)

  for (const corrupt of [
    r => r.events[0].id = String(+r.events[0].id+1), // gap in recent history
    r => r.events[72].kind = 'Navigation', // older than the first gap
    r => r.events[79].id = '6', // out of order
    r => r.pins[0].kind = 'Layout', // could not have skipped this layout
    r => r.pins[0].id = '5', // mismatched retained source
    r => r.pins[0].id = '200'
  ]) {
    const record = JSON.parse(host.text)
    corrupt(record)
    assert.match(open(browser(JSON.stringify(record))).read().warning,/invalid/,String(corrupt))
  }

  // The five recalls now take priority over the oldest five layouts.
  const recalled = again.read().events.slice(0,5)
  for (let i=1; i<=80; i++) again.pan({},i)
  again.flush()
  const last = open(host)
  assert.deepEqual(last.read().events.slice(72),[...recalled,...layouts.slice(0,3)])
  last.act({type:'restore',id:middle.id})
  assert.deepEqual(last.read().space,middle.space)
})

test('contiguous v1 history still opens and sparse layouts leave room for more recent pans', () => {
  const {host,pan,act,flush} = open()
  for (let i=1; i<=82; i++) pan({},i)
  flush()
  const again = open(host)
  assert.equal(again.read().warning,'')
  assert.equal(again.read().events.at(-1).id,'3')
  const legacy = JSON.parse(host.text)
  legacy.events[0].at = 0 // a clock change cannot reorder or renumber the log
  assert.deepEqual(open(browser(JSON.stringify(legacy))).read().events,legacy.events)
  legacy.events.forEach((e,i) => e.id = String(Number.MAX_SAFE_INTEGER-1-i))
  const exhausted = open(browser(JSON.stringify(legacy)))
  assert.equal(exhausted.read().warning,'')
  exhausted.pan({},83)
  exhausted.flush()
  assert.deepEqual(exhausted.host.writes,[])
  act({type:'resize',path:'',ratio:0.37})
  for (let i=83; i<=165; i++) pan({},i)
  flush()
  const {events,warning} = open(host).read()
  assert.equal(warning,'')
  assert.deepEqual(events.map(e => +e.id),[...Array.from({length:79},(_,i) => 166-i),83])
})

test('old pin survives eviction with four full native trails and cases, then unpins across reopen', t => {
  const {host,read,act,nav,pane,latest,pan} = open()
  nav('B',{type:'seek',time:420,role:'Reviewer'})
  nav('B',{type:'branch',scenario:'fast'})
  for (let i=0; i<16; i++) nav('B',{type:'find',id:i%2 ? 'terminal' : 'payable'})
  assert.equal(pane('B').nav.back.length,12)
  act({type:'close',id:'A'})
  act({type:'split',id:'B',axis:'y'})
  act({type:'split',id:'B',axis:'x'})
  act({type:'split',id:'A',axis:'x'})
  act({type:'resize',path:'a',ratio:0.74})
  act({type:'view',id:'C',patch:{drawing:'Process'}})
  nav('C',{type:'select',pick:'gate'})
  nav('D',{type:'overlay',value:'Risk'})
  pan({},14,pathOf(d,'terminal'),2,'A')
  const pinned = freeze(latest())
  nav('A',{type:'back'})
  act({type:'pin',id:pinned.id})
  assert.deepEqual(read().pins,[{...pinned,label:''}])
  act({type:'label',id:pinned.id,label:'x'.repeat(90)})
  assert.equal(read().pins[0].label.length,80)
  act({type:'label',id:pinned.id,label:'At close'})
  for (let i=1; i<=81; i++) pan({},i,pathOf(d,'terminal'),1,'B')
  host.idle()
  assert.equal(read().events.length,80)
  assert.equal(read().warning,'')
  assert.ok(!read().events.some(e => e.id === pinned.id))
  const reopened = open(host)
  const writes = host.writes.length
  reopened.mount()
  assert.equal(host.writes.length,writes)
  assert.equal(reopened.read().warning,'')
  assert.equal(reopened.read().pins[0].label,'At close')
  const later = reopened.latest()
  reopened.act({type:'restore',id:pinned.id})
  assert.deepEqual(reopened.read().space,pinned.space)
  assert.equal(reopened.read().events[1],later)
  assert.equal(reopened.read().events.length,80)
  reopened.nav('D',{type:'back'})
  assert.equal(reopened.pane('D').nav.back.length,11)
  assert.equal(reopened.pane('A').nav.back.length,12)
  reopened.act({type:'unpin',id:pinned.id})
  const again = open(host)
  assert.equal(again.read().warning,'')
  assert.deepEqual(again.read().pins,[])
  assert.deepEqual(again.read().space,reopened.read().space)
  t.diagnostic('4 panes, 80 events after unpin · ' + host.text.length + ' JSON characters')
})

test('pin ceiling is visible, preserves all pins and clears after unpin', () => {
  const {host,pan,read,act} = open()
  for (let i=1; i<=12; i++) {
    pan({},i)
    act({type:'pin'})
  }
  const all = freeze(read().pins)
  assert.match(read().warning,/12/)
  assert.deepEqual(open(host).read().pins,all)
  pan({},13)
  act({type:'pin'})
  assert.equal(read().pins,all)
  act({type:'unpin',id:all[5].id})
  assert.equal(read().warning,'')
  act({type:'pin'})
  assert.equal(read().pins[0].space.panes.A.nav.visit.x,13)
})

test('malformed, stale, excessive or inconsistent storage cannot supply even a partial workspace', () => {
  const {host,nav,act} = open()
  nav('B',{type:'seek',time:420})
  nav('B',{type:'keep'})
  nav('B',{type:'follow',id:'terminal#0'})
  act({type:'pin'})
  nav('A',{type:'inspect'})
  const valid = host.text
  assert.equal(open(host).read().warning,'')
  const reject = (text,reason) => {
    const damaged = browser(text)
    const copy = open(damaged)
    assert.match(copy.read().warning,/session/,reason)
    assert.equal(copy.read().canRecover,true)
    assert.equal(copy.read().events.length,0)
    assert.deepEqual(copy.pane('A').nav,initial(d))
    copy.mount()
    assert.equal(copy.latest().title,'Opened workspace')
    copy.act({type:'pin'})
    copy.pan({},7)
    copy.flush()
    assert.equal(copy.read().pins.length,1)
    assert.equal(damaged.text,text)
    assert.deepEqual(damaged.writes,[])
    assert.deepEqual(damaged.access,[['get',key]])
  }
  reject('{','truncated')
  reject(valid.padEnd(4_000_001,' '),'oversized')
  for (const corrupt of [
    r => r.version++,
    r => r.revision = 'another revision',
    r => r.permission = true,
    r => r.events[1].id = r.events[0].id,
    r => r.events.forEach(e => e.id = String(+e.id+1)),
    r => r.events[1].id = '03',
    r => r.events[1].id = 3,
    r => r.events[1].kind = 'Command',
    r => r.events[1].at = -1,
    r => r.events[1].space.tree.a = 'B',
    r => r.events[1].space.tree.ratio = 0.99,
    r => r.events[1].space.active = 'C',
    r => r.events[1].space.panes.A.drawing = 'Unknown',
    r => r.events[1].space.panes.A.prefs.held = ['missing'],
    r => r.events[1].space.panes.B.nav.visit.cases['handover@1'].time = 304,
    r => r.events[1].space.panes.B.nav.visit.via.origin.path[0].surface = 'invalid',
    r => r.events[1].space.panes.B.nav.visit.via.grant = true,
    r => r.events[1].space.panes.B.nav.visit.x = 1e12,
    r => r.events[1].space.panes.B.nav.kept[0].cases = {unknown:{}},
    r => r.events[1].space.panes.B.nav.back[0].pick = 'invalid',
    r => r.events[1].space.panes.B.nav.back = Array(13).fill(initial(d).visit),
    r => r.events[0].space.panes.A.nav.visit.mirror.source = 'other',
    r => r.space.panes.B.nav.visit.x++,
    r => r.pins[0].space.panes.B.nav.visit.x++,
    r => r.pins[0].label = 'a'.repeat(81),
    r => r.pins = Array(13).fill(r.pins[0]),
    r => r.events = Array(81).fill(r.events[0])
  ]) {
    const record = JSON.parse(valid)
    corrupt(record)
    reject(JSON.stringify(record),String(corrupt))
  }
})

test('only explicit recovery backs up the original bytes and resumes the current session across reload', () => {
  for (const original of ['', ' \n{damaged\u0000🌊\r\n']) {
    const host = browser(original)
    const {act,read,mount,pan,subscribe} = open(host)
    const finish = mount()
    act({type:'split',id:'B',axis:'y'})
    act({type:'pin'})
    pan({},12)
    act({type:'recover',key:'unrelated'})
    act(Object.create({type:'recover'}))
    assert.equal(read().canRecover,true)
    assert.match(read().warning,/invalid recovery.*session/i)
    assert.deepEqual(host.access,[['get',key]])
    const before = freeze(read())
    let published
    subscribe(() => published = read())
    act({type:'recover'})
    assert.equal(published,read())
    assert.equal(read().warning,'')
    assert.equal(read().canRecover,false)
    assert.deepEqual(host.access,[
      ['get',key], ['get',key], ['get',backup], ['set',backup], ['get',backup],
      ['get',key], ['set',key], ['get',key], ['get',backup]
    ])
    assert.equal(host.damaged,original)
    const again = open(host)
    for (const field of ['events','pins','space']) assert.deepEqual(again.read()[field],before[field])
    assert.equal(again.read().canRecover,false)
    act({type:'recover'})
    again.act({type:'recover'})
    assert.equal(host.writes.length,2)
    pan({},19)
    finish()
    assert.equal(open(host).pane('A').nav.visit.x,19)
    assert.equal(host.damaged,original)
    assert.ok(host.access.every(([,name]) => name === key || name === backup))
  }
})

test('successive recoveries preserve occupied slots and unrelated storage', () => {
  const host = browser('first')
  host.extra.set('other','untouched')
  for (const original of ['first','second','third']) {
    host.text = original
    const {act,read} = open(host)
    act({type:'recover'})
    assert.equal(read().warning,'')
    assert.equal(open(host).read().warning,'')
  }
  assert.equal(host.damaged,'first')
  assert.deepEqual([...host.extra],[['other','untouched'],[backup+'.1','second'],[backup+'.2','third']])
  assert.deepEqual(host.access.filter(([op]) => op === 'set').map(([,name]) => name),
    [backup,key,backup+'.1',key,backup+'.2',key])
})

test('after primary quota a new controller verifies and reuses the exact backup without writing it', () => {
  for (const previous of [null,'older']) {
    const host = browser('{broken')
    host.damaged = previous
    const slot = previous === null ? backup : backup+'.1'
    const {setItem} = host.localStorage
    host.localStorage.setItem = (name,value) => {
      if (name === key) throw Error('quota')
      setItem(name,value)
    }
    const failed = open(host)
    failed.act({type:'recover'})
    assert.match(failed.read().warning,/recover.*session/i)
    assert.equal(host.text,'{broken')
    assert.equal(host.localStorage.getItem(slot),host.text)
    host.localStorage.setItem = setItem
    host.access.length = 0
    const retry = open(host)
    retry.pan({},47)
    retry.act({type:'recover'})
    assert.equal(retry.read().warning,'')
    assert.deepEqual(host.access.filter(([op]) => op === 'set'),[['set',key]])
    assert.equal(host.access.filter(([,name]) => name === slot).length,3)
    assert.equal(host.damaged,previous ?? '{broken')
    assert.equal(host.localStorage.getItem(slot),'{broken')
    assert.equal(open(host).pane('A').nav.visit.x,47)
  }
})

test('a changed backup or primary during reuse stops recovery without writes', () => {
  for (const changed of [backup,key]) {
    const host = browser('{broken')
    host.damaged = host.text
    const {act,read} = open(host)
    const {getItem} = host.localStorage
    host.localStorage.getItem = name => {
      const value = getItem(name)
      if (name === backup) {
        if (changed === backup) host.damaged = 'different'
        else host.text = 'different'
      }
      return value
    }
    act({type:'recover'})
    assert.match(read().warning,/recover.*session/i)
    assert.deepEqual(host.writes,[])
  }
})

test('recovery refuses conflicts, denied access and unconfirmed writes without automatic retries', () => {
  const original = '{broken'
  const both = [backup,key]
  for (const [fail,attempts,expectedBackup,primary] of [
    ['changed', [], null, 'new'],
    ['removed', [], null, null],
    ['read denied', [], null, original],
    ['invalid session', [], null, original],
    ['backup quota', [backup], null, original],
    ['silent backup', [backup], null, original],
    ['backup read denied', [backup], original, original],
    ['concurrent', [backup], original, 'new'],
    ['primary quota', both, original, original],
    ['silent primary', both, original, original],
    ['readback denied', both, original, 'written'],
    ['replaced', both, original, 'new']
  ]) {
    const host = browser(original)
    const {read,act,mount,pan,flush} = open(host)
    const finish = mount()
    pan({},29)
    if (fail === 'changed') host.text = 'new'
    if (fail === 'removed') host.text = null
    if (fail === 'invalid session') read().space.active = 'Z'
    const {getItem,setItem} = host.localStorage
    const writes = []
    host.localStorage.getItem = name => {
      if (fail === 'read denied' || (fail === 'readback denied' && writes.includes(key)) ||
          (fail === 'backup read denied' && writes.includes(backup))) throw Error('denied')
      return getItem(name)
    }
    host.localStorage.setItem = (name,value) => {
      writes.push(name)
      if (fail === (name === key ? 'primary quota' : 'backup quota')) throw Error('quota')
      if (fail === (name === key ? 'silent primary' : 'silent backup')) return
      setItem(name,value)
      if (fail === 'concurrent' && name === backup) host.text = 'new'
      if (fail === 'replaced' && name === key) host.text = 'new'
    }
    act({type:'recover'})
    assert.match(read().warning,/recover.*session/i,fail)
    assert.equal(read().canRecover,false,fail)
    assert.equal(host.damaged,expectedBackup,fail)
    if (primary === 'written') assert.deepEqual(JSON.parse(host.text).space,read().space)
    else assert.equal(host.text,primary,fail)
    act({type:'recover'})
    pan({},31)
    flush()
    finish()
    assert.equal(read().space.panes.A.nav.visit.x,31)
    assert.deepEqual(writes,attempts,fail)
  }
})

test('denied reads, quota, changed storage and failed readback stay usable in memory', () => {
  const denied = browser()
  Object.defineProperty(denied,'localStorage',{get() { throw Error('denied') }})
  const local = open(denied)
  assert.match(local.read().warning,/session/)
  assert.equal(local.read().canRecover,false)
  local.act({type:'recover'})
  assert.deepEqual(denied.access,[])
  local.mount()
  assert.equal(local.latest().title,'Opened workspace')
  local.act({type:'split',id:'B',axis:'y'})
  assert.equal(local.read().space.active,'C')
  for (const fail of ['quota','changed','silent']) {
    const {host,act,read,pan} = open()
    act({type:'pin'})
    let attempts = 0
    if (fail === 'changed') host.text = '{'
    else host.localStorage.setItem = () => {
      attempts++
      if (fail === 'quota') throw Error('quota')
    }
    const last = host.text
    pan({},32)
    host.idle()
    assert.match(read().warning,/this change.*session/i,fail)
    assert.equal(read().canRecover,false)
    act({type:'recover'})
    act({type:'unpin',id:read().pins[0].id})
    act({type:'close',id:'A'})
    assert.equal(read().space.active,'B')
    assert.deepEqual(read().pins,[])
    assert.equal(host.text,last)
    assert.equal(attempts,fail === 'changed' ? 0 : 1)
  }
})

test('direct native zoom and pan bursts respect token boundaries and repeated visits stay quiet', () => {
  const {nav,host,read,latest} = open()
  const gesture = {}
  for (const z of [1.1,1.2,1.3]) nav('A',{type:'zoom',z,gesture})
  for (const x of [2,4,6]) nav('A',{type:'pan',x,y:1,gesture})
  assert.equal(read().events.length,2)
  assert.equal(host.writes.length,0)
  assert.equal(read().space.panes.A.nav.visit.z,1.3)
  assert.equal(latest().space.panes.A.nav.visit.x,6)
  nav('A',{type:'find',id:'payable'})
  nav('A',{type:'find',id:'payable'})
  const at = latest()
  nav('A',{type:'find',id:'payable'})
  assert.equal(latest(),at)
  assert.deepEqual(open(host).read().events,read().events)
})
