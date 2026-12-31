import {useLayoutEffect, useState, useSyncExternalStore} from 'react'
import {
  cameraStep, getPlace, initial, operations, restore, save, subject, transition
} from '../navigation-calculus-5/navigation.mjs'
import {defaults, recall, snapshot} from '../navigation-calculus-5/detail.mjs'
import {atlas, pathKey} from '../navigation-calculus-5/geometry.mjs'
import {machineView} from '../navigation-calculus-5/runtime.mjs'

const ids = ['A', 'B', 'C', 'D']
const kinds = ['Layout', 'Navigation', 'Representation', 'Investigation', 'Simulation']
const eventLimit = 80, pinLimit = 12, backLimit = 12, maxChars = 4_000_000
const recentLimit = eventLimit - 8
const version = 1
export const historyKey = d => 'multiverse.viewport-history.v' + version + '.' + d.revision

function opening(d) {
  const pane = nav => ({nav, drawing:'Terrain', prefs:{...structuredClone(defaults), mini:'closed'}, preference:'auto'})
  return {
    tree:{axis:'x', ratio:0.5, a:'A', b:'B'}, active:'A',
    panes:{A:pane(initial(d)), B:pane(transition(d, initial(d), {type:'find', id:'terminal'}))}
  }
}

const same = (a,b) => a === b || JSON.stringify(a) === JSON.stringify(b)
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v)
const axis = value => value === 'x' || value === 'y'
const ratio = n => Number.isFinite(n) && n >= 0.18 && n <= 0.82
const line = (s,max) => typeof s === 'string' && s.length <= max && !/[\x00-\x1f]/.test(s)

function check(ok) {
  if (!ok) throw Error('Invalid private workspace')
}
function fields(value, names) {
  check(object(value) && Object.keys(value).length === names.length && names.every(k => Object.hasOwn(value,k)))
}

// Native recall validates detail regions, including Hold ancestry. Use a
// neutral camera so its named-view framing limits don't restrict navigation.
function checkView(d, world, {drawing, prefs, preference}) {
  check(['Terrain','Process','Operations'].includes(drawing))
  check(['auto','mouse','trackpad'].includes(preference))
  fields(prefs, Object.keys(defaults))
  const root = initial(d)
  recall(d, world, root, snapshot('', root.visit, prefs))
}

function checkAddress(v) {
  for (const step of v.path) fields(step, ['surface','pick'])
}

function checkVisit(v) {
  checkAddress(v)
  if (v.via !== null) {
    const edge = Object.hasOwn(v.via,'edge')
    fields(v.via, edge ? ['from','label','origin','edge'] : ['from','label','origin'])
    check(typeof v.via.from === 'string' && (!edge || !!v.via.edge))
    fields(v.via.origin, ['surface','pick','path'])
    checkAddress(v.via.origin)
  }
  if (v.mirror) {
    checkVisit({...v.mirror, mirror:null})
    for (const prior of v.mirror.prior) checkVisit({...prior, mirror:null})
  }
}

function checkPane(d, world, pane) {
  fields(pane, ['nav','drawing','prefs','preference'])
  checkView(d, world, pane)
  const n = pane.nav
  fields(n, ['visit','back','kept','positions'])
  check(Array.isArray(n.back) && n.back.length <= backLimit && object(n.positions))
  // The native reader owns routes, camera, machine controls, arrivals,
  // inspection captures, Back and kept visits. It must accept every one.
  restore(d, save(d,n))
  for (const v of [n.visit, ...n.back, ...n.kept]) checkVisit(v)
  for (const [key,p] of Object.entries(n.positions)) {
    fields(p, ['x','y'])
    const [surface,pick] = JSON.parse(key)
    check(typeof surface === 'string' && key === JSON.stringify([surface,pick]))
  }
}

function checkSpace(d, world, space) {
  fields(space, ['tree','active','panes'])
  const leaves = []
  function walk(t, depth) {
    if (ids.includes(t)) {
      check(!leaves.includes(t))
      leaves.push(t)
      return
    }
    check(depth < 3)
    fields(t, ['axis','ratio','a','b'])
    check(axis(t.axis) && ratio(t.ratio))
    walk(t.a, depth+1)
    walk(t.b, depth+1)
  }
  walk(space.tree, 0)
  fields(space.panes, leaves)
  check(leaves.includes(space.active))
  for (const id of leaves) checkPane(d, world, space.panes[id])
}

function decode(d, world, text) {
  check(text.length <= maxChars)
  const data = JSON.parse(text)
  fields(data, ['version','revision','space','events','pins'])
  check(data.version === version && data.revision === d.revision)
  const {space, events, pins} = data
  check(Array.isArray(events) && events.length <= eventLimit && Array.isArray(pins) && pins.length <= pinLimit)
  checkSpace(d, world, space)
  const keys = ['id','at','kind','title','space']
  function checkEvent(e, pinned) {
    fields(e, pinned ? [...keys,'label'] : keys)
    check(typeof e.id === 'string' && /^[1-9][0-9]{0,15}$/.test(e.id) && +e.id < Number.MAX_SAFE_INTEGER)
    check(Number.isSafeInteger(e.at) && e.at >= 0 && e.at <= 8.64e15)
    check(kinds.includes(e.kind) && line(e.title,160) && e.title.trim())
    checkSpace(d, world, e.space)
  }
  // IDs give the order even if the wall clock changes. Only older layouts
  // can survive a gap, and eviction starts only once the window is full.
  const full = events.length === eventLimit
  for (const [i,e] of events.entries()) {
    checkEvent(e,false)
    if (i) check(+e.id < +events[i-1].id)
    if (+e.id !== +events[0].id - i) check(full && i >= recentLimit && e.kind === 'Layout')
  }
  if (!full && events.length) check(events.at(-1).id === '1')
  // Only focus can change without a new event. A pin that still has a
  // source in the window must describe that exact event.
  if (events.length) check(same(space, {...events[0].space, active:space.active}))
  else check(same(space, {...opening(d), active:space.active}))
  check(new Set(pins.map(p => p.id)).size === pins.length)
  for (const p of pins) {
    checkEvent(p,true)
    const {label,...event} = p
    check(line(label,80) && events.length && +p.id <= +events[0].id)
    const source = events.find(e => e.id === p.id)
    // An evicted pan can sit between two retained layouts. A skipped
    // layout would have displaced the older one.
    check(source ? same(source,event) : full && (p.kind !== 'Layout' || +p.id < +events.at(-1).id))
  }
  return {space,events,pins}
}

function replaceLeaf(t, id, replacement) {
  if (typeof t === 'string') return t === id ? replacement : t
  const a = replaceLeaf(t.a,id,replacement), b = replaceLeaf(t.b,id,replacement)
  return a && b ? {...t,a,b} : a || b
}
function resize(t, path, value) {
  if (typeof t === 'string') return t
  if (!path) return {...t,ratio:value}
  const side = path[0]
  return {...t,[side]:resize(t[side],path.slice(1),value)}
}
function first(t) {
  return typeof t === 'string' ? t : first(t.a)
}

function describe(d, before, nav, a) {
  const v = nav.visit, n = subject(d,v)
  const name = getPlace(d,v)?.title || n.title
  switch (a.type) {
    case 'branch':
    case 'seek': {
      const {controls,values} = machineView(d,v,n)
      const changes = controls.filter(c => Object.hasOwn(a,c.key)).map(c => {
        const value = values[c.key]
        return c.label + ' · ' + (c.toggle ? (value ? 'On' : 'Off') : c.options.find(([x]) => x === value)[1])
      })
      return ['Simulation',changes.join(' · ')]
    }
    case 'pivot': return ['Representation', v.view === 'map' ? 'Map' : 'List']
    case 'overlay': return ['Investigation', v.overlay + ' overlay']
    case 'inspect': return ['Investigation','Inspect canvas']
    case 'keep': return ['Investigation',(nav.kept.length > before.kept.length ? 'Kept ' : 'Released ') + name]
    case 'move': return ['Layout','Moved ' + name]
    case 'pan':
    case 'zoom': return ['Navigation',(a.type === 'zoom' || v.z !== before.visit.z ? 'Zoom · ' : 'Pan · ') + d.nodes[v.surface].title]
    case 'follow': return ['Navigation',v.via.label + ' · ' + name]
    default: return ['Navigation',operations[a.type].name + ' · ' + name]
  }
}

function viewTitle(p, next) {
  if (p.drawing !== next.drawing) return next.drawing
  if (p.preference !== next.preference) return 'Scroll · ' + next.preference
  if (p.prefs.mini !== next.prefs.mini) return 'Minimap · ' + next.prefs.mini
  if (p.prefs.scope !== next.prefs.scope) return 'Minimap region'
  return 'Detail · ' + next.prefs.mode
}

// Everything in this step is immutable input, including time and whether
// the native token continues the current gesture. Only scratch is mutable.
function step(d, world, state, msg, at, continuing) {
  const {space,events,pins,epoch} = state
  const {tree,panes,active} = space
  const {type,id} = msg
  const pane = ids.includes(id) && panes[id]
  function record(next, kind, title, motion = null) {
    const previous = Number(events[0]?.id ?? 0)
    const number = continuing ? previous : previous+1
    check(number < Number.MAX_SAFE_INTEGER)
    const event = {
      id:String(number), at, kind,
      title:title.replace(/\s+/g,' ').trim().slice(0,160), space:next
    }
    const kept = [event,...(continuing ? events.slice(1) : events)]
    if (kept.length > eventLimit) {
      // Keep the newest 72, then favour layouts in the remaining slots.
      // An all-layout tail gives -1, dropping the oldest layout.
      const drop = kept.findLastIndex((e,i) => i >= recentLimit && e.kind !== 'Layout')
      kept.splice(drop,1)
    }
    return {space:next, events:kept, pins, epoch, motion}
  }
  function update(next, kind, title, motion) {
    return record({...space, panes:{...panes,[id]:next}}, kind, id + ' · ' + title, motion)
  }
  switch (type) {
    case 'focus':
      if (pane && id !== active) return {...state, space:{...space,active:id}, motion:null}
      break
    case 'split': {
      const added = ids.find(k => !panes[k])
      if (!pane || !added || !axis(msg.axis)) break
      const branch = {axis:msg.axis, ratio:0.5, a:id, b:added}
      return record({
        tree:replaceLeaf(tree,id,branch), active:added, panes:{...panes,[added]:structuredClone(pane)}
      }, 'Layout','Split ' + id + (msg.axis === 'x' ? ' right' : ' below') + ' · ' + added)
    }
    case 'close': {
      if (!pane || typeof tree === 'string') break
      const next = replaceLeaf(tree,id,null)
      const {[id]:removed,...remaining} = panes
      return record({tree:next, active:id === active ? first(next) : active, panes:remaining}, 'Layout','Closed pane ' + id)
    }
    case 'resize': {
      if (typeof msg.path !== 'string' || !/^[ab]{0,2}$/.test(msg.path) || !ratio(msg.ratio)) break
      const next = resize(tree,msg.path,msg.ratio)
      if (!same(tree,next)) return record({...space,tree:next}, 'Layout','Resized split · ' + Math.round(msg.ratio*100) + '%')
      break
    }
    case 'restore': {
      const found = events.find(e => e.id === id) ?? pins.find(p => p.id === id)
      if (!found) break
      return {...record(found.space, 'Layout','Restored · ' + found.title), epoch:epoch+1}
    }
    case 'pin': {
      if (pins.length >= pinLimit) break
      let current = state
      if (id === undefined && !same(space,events[0]?.space)) {
        current = record(space, 'Layout','Current workspace · pane ' + active)
      }
      const event = id === undefined ? current.events[0] : events.find(e => e.id === id)
      if (!event || pins.some(p => p.id === event.id)) break
      return {...current, pins:[{...event,label:''},...pins], motion:null}
    }
    case 'unpin':
      if (pins.some(p => p.id === id)) return {...state, pins:pins.filter(p => p.id !== id), motion:null}
      break
    case 'label': {
      const target = pins.find(p => p.id === id)
      if (!target || typeof msg.label !== 'string') break
      const label = msg.label.replace(/[\x00-\x1f]/g,' ').slice(0,80)
      if (label !== target.label) return {...state, pins:pins.map(p => p === target ? {...p,label} : p), motion:null}
      break
    }
    case 'view': {
      if (!pane || !object(msg.patch) || Object.keys(msg.patch).some(k => !['drawing','prefs','preference'].includes(k))) break
      const next = {...pane,...structuredClone(msg.patch)}
      checkView(d,world,next)
      if (!same(next,pane)) return update(next,'Representation',viewTitle(pane,next))
      break
    }
    case 'nav': {
      if (!pane || !object(msg.action)) break
      const a = msg.action, before = pane.nav
      const camera = a.type === 'pan' || a.type === 'zoom'
      const motion = camera ? (continuing ? {...state.motion} : {id,type:a.type}) : null
      let nav
      if (a.type === 'pan' && a.path) {
        const path = world.frames.get(pathKey(a.path))?.path
        check(path && path.every((step,i) => step.surface === a.path[i].surface))
        // Native cameraStep marks a single Back origin on the first crossing.
        nav = cameraStep(d,before,{...a,path},motion)
      } else {
        nav = transition(d,before,a)
      }
      if (nav === before) break
      if (a.type === 'find' && same(nav.visit,before.visit)) break
      if (motion && nav.visit.path === before.visit.path) {
        if (['x','y','z','pick'].every(k => nav.visit[k] === before.visit[k])) break
      } else if (same(nav,before)) break
      if (nav.back.length > backLimit) nav = {...nav,back:nav.back.slice(-backLimit)}
      const [kind,title] = describe(d,before,nav,a)
      return update({...pane,nav},kind,title,motion)
    }
  }
  return state
}

// One controller per mounted HUD. No navigation effect is replayed on load.
export function createHistory(d, host = globalThis) {
  const key = historyKey(d), world = atlas(d)
  const listeners = new Set()
  let state = {space:opening(d), events:[], pins:[], epoch:0, motion:null}
  let storage, source, token, timer, current
  let warning = '', dirty = false, canRecover = false
  try {
    storage = host.localStorage
    source = storage.getItem(key)
    check(source === null || typeof source === 'string')
    if (source !== null) state = {...state,...decode(d,world,source)}
  } catch {
    canRecover = typeof source === 'string'
    warning = canRecover
      ? 'Saved workspace is invalid or out of date. Original preserved. Changes last only in this session.'
      : 'Storage unavailable. Changes last only in this session.'
  }

  function publish() {
    const {space,events,pins,epoch} = state
    const limit = pins.length === pinLimit ? '12 pins reached. Unpin one to add another.' : ''
    current = {space,events,pins,epoch,act,canRecover,warning:[warning,limit].filter(Boolean).join(' ')}
    for (const notify of listeners) notify()
  }

  function persist(recovering) {
    const {space,events,pins} = state
    const text = JSON.stringify({version,revision:d.revision,space,events,pins})
    let backup
    if (recovering) {
      decode(d,world,text)
      check(storage.getItem(key) === source)
      const base = key + '.damaged'
      // One more slot than stored keys guarantees a vacancy in stable storage.
      // Keep the search bounded for storage adapters without length too.
      const limit = storage.length ?? 64
      check(Number.isSafeInteger(limit) && limit >= 0)
      for (let i = 0; i <= limit; i++) {
        const candidate = i === 0 ? base : base + '.' + i
        const saved = storage.getItem(candidate)
        if (saved !== null && saved !== source) continue
        backup = candidate
        if (saved === null) storage.setItem(backup,source)
        break
      }
      check(backup !== undefined)
      check(storage.getItem(backup) === source)
    }
    check(text.length <= maxChars && storage.getItem(key) === source)
    storage.setItem(key,text)
    check(storage.getItem(key) === text)
    if (recovering) check(storage.getItem(backup) === source)
    source = text
    warning = ''
  }

  function write() {
    if (timer !== undefined) {
      host.clearTimeout(timer)
      timer = undefined
    }
    if (!dirty || warning) return
    dirty = false
    try {
      persist(false)
    } catch {
      warning = 'Could not confirm this change was saved. It may be lost on reload. Later changes last only in this session.'
    }
  }
  function flush() {
    const previous = warning
    write()
    if (warning !== previous) publish()
  }

  function act(msg) {
    if (!object(msg)) return
    if (msg.type === 'recover') {
      if (!canRecover) return
      if (!Object.hasOwn(msg,'type') || Reflect.ownKeys(msg).length !== 1) {
        warning = 'Invalid recovery request. Original preserved. Changes last only in this session.'
      } else {
        canRecover = false
        try {
          persist(true)
        } catch {
          warning = 'Could not confirm recovery. Changes in this session may be lost on reload.'
        }
      }
      publish()
      return
    }
    const gesture = msg.type === 'nav' && msg.action?.gesture
    const continuing = object(gesture) && gesture === token &&
      state.motion?.id === msg.id && state.motion.type === msg.action.type
    let next
    try {
      next = step(d,world,state,msg,Date.now(),continuing)
    } catch {
      // The native navigator refuses unavailable paths and invalid case inputs.
      return
    }
    if (next === state) return
    state = next
    token = state.motion ? gesture : null
    if (!warning) {
      dirty = true
      if (state.motion) {
        if (timer !== undefined) host.clearTimeout(timer)
        timer = host.setTimeout(flush,300)
      } else write()
    }
    publish()
  }

  function mount() {
    if (!state.events.length) {
      const event = {id:'1', at:Date.now(), kind:'Layout', title:'Opened workspace', space:state.space}
      state = {...state, events:[event]}
      if (!warning) {
        dirty = true
        write()
      }
      publish()
    }
    const hidden = () => { if (host.document.hidden) flush() }
    host.addEventListener('pagehide',flush)
    host.document.addEventListener('visibilitychange',hidden)
    return () => {
      host.removeEventListener('pagehide',flush)
      host.document.removeEventListener('visibilitychange',hidden)
      flush()
    }
  }

  publish()
  return {
    getSnapshot:() => current,
    subscribe(notify) {
      listeners.add(notify)
      return () => listeners.delete(notify)
    },
    mount, flush
  }
}

export function useHistory(d) {
  const [store] = useState(() => createHistory(d))
  useLayoutEffect(store.mount,[store])
  return useSyncExternalStore(store.subscribe,store.getSnapshot,store.getSnapshot)
}
