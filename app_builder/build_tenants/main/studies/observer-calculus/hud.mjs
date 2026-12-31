// The T-040 controller expects a separate storage boundary per person. These
// hosts emulate isolated profiles. They persist visits, never delivered answers.
import {createHistory} from '../viewport-history/history.mjs'
import {instances} from './harbour.mjs'

export function openHUD(data, storage = new Map()) {
  const fresh = storage.size === 0
  const host = Object.assign(new EventTarget(), {
    document:new EventTarget(), setTimeout, clearTimeout,
    localStorage:{
      getItem:key => storage.get(key) ?? null,
      setItem:(key,value) => storage.set(key,value)
    }
  })
  const {mount, getSnapshot:read, flush} = createHistory(data,host)
  const close = mount()
  const send = message => {
    read().act(message)
    flush()
    if (read().warning) throw Error(read().warning)
  }
  const nav = (id, action) => send({type:'nav',id,action})
  const pane = id => read().space.panes[id].nav
  function question(id) {
    const v = pane(id).visit
    if (v.surface !== 'terminal') throw Error('Outside the terminal')
    const {role, time, scenario} = v.cases['handover@1'] ??
      {role:'Receiver',time:300,scenario:'original'}
    const subject = v.pick === null ? v.surface :
      data.nodes[v.surface].children.find(entry => entry.id === v.pick).ref
    return {revision:data.revision, subject, role, time, instanceId:instances[scenario], branch:scenario}
  }
  // Terminal placements are public fixture references. Every answer is acquired separately.
  function selectLinked(ids, pick) {
    for (const id of ids) nav(id, {type:'select',pick})
  }
  // No answer cache. Resolve each paint, including immediately after recovery.
  function paint(id, actor, reader) {
    const q = question(id)
    const answer = reader.deliver(actor, reader.request(actor,q), q)
    return answer
  }
  if (fresh) send({type:'close',id:'A'})
  return {read, close, send, nav, pane, question, selectLinked, paint}
}
