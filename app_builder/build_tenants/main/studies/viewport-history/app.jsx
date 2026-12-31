import '../navigation-calculus-5/offline.mjs'
import React, {useEffect, useLayoutEffect, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import d from 'study:catalogue'
import {useHistory} from './history.mjs'
import {Pane} from './Pane.jsx'
import {getPlace, subject} from '../navigation-calculus-5/navigation.mjs'
import {
  AlertTriangle, Check, ChevronDown, Columns2, GripHorizontal, GripVertical, History,
  Layers3, Pencil, Pin, PinOff, Rows2, X
} from 'lucide-react'

const kinds = ['All', 'Layout', 'Navigation', 'Representation', 'Investigation', 'Simulation']
const gutter = 14
const minimum = {x: 315, y: 225}
const clamp = n => Math.min(.82, Math.max(.18, n))
const leaves = t => typeof t === 'string' ? [t] : [...leaves(t.a), ...leaves(t.b)]

// Size from the leaves up, excluding each grip from its two children's share.
// Scrolling, rather than a clamped grid track, keeps even nested ratios exact.
function measure(tree, preview, path = '') {
  if (typeof tree === 'string') return {id: tree, name: tree, ...minimum}
  const {axis} = tree
  const ratio = preview?.path === path ? preview.ratio : tree.ratio
  const a = measure(tree.a, preview, path + 'a')
  const b = measure(tree.b, preview, path + 'b')
  const cross = axis === 'x' ? 'y' : 'x'
  const size = Math.max(a[axis] / ratio, b[axis] / (1 - ratio))
  return {axis, path, ratio, a, b, name: a.name + ' + ' + b.name,
    [axis]: Math.ceil(size) + gutter, [cross]: Math.max(a[cross], b[cross])}
}

function Surface({space, act, surface}) {
  const [preview, setPreview] = useState(null)
  const gesture = useRef(null)
  const resetScroll = useRef(null)
  const root = measure(space.tree, preview)
  const count = Object.keys(space.panes).length

  useLayoutEffect(() => {
    const area = surface.current
    const reveal = () => {
      if (!gesture.current) area.querySelector('.vh-leaf[data-active="true"]')?.scrollIntoView({block: 'nearest', inline: 'nearest'})
    }
    reveal()
    const observer = new ResizeObserver(reveal)
    observer.observe(area)
    return () => observer.disconnect()
  }, [count])

  useLayoutEffect(() => {
    const g = gesture.current
    if (resetScroll.current) {
      const {scroll, before} = resetScroll.current
      surface.current[scroll] = before
      resetScroll.current = null
    }
    if (!g || !preview) return
    if (g.key) {
      g.bar.scrollIntoView({block: 'nearest', inline: 'nearest'})
      return
    }
    // Keep the grip under the pointer even if a minimum grew the canvas.
    const rect = g.bar.getBoundingClientRect()
    surface.current[g.scroll] += rect[g.start] - g.origin - g.delta
  }, [preview])

  function finish(commit) {
    const g = gesture.current
    if (!g) return
    gesture.current = null
    if (!g.key && g.bar.hasPointerCapture(g.pointer)) g.bar.releasePointerCapture(g.pointer)
    setPreview(null)
    if (!commit) {
      if (g.delta !== undefined) resetScroll.current = {scroll: g.scroll, before: g.before}
      return
    }
    if (g.ratio !== g.initial) act({type: 'resize', path: g.path, ratio: g.ratio})
  }

  // A path can refer to another split after a workspace change.
  useLayoutEffect(() => {
    if (gesture.current?.tree !== space.tree) finish(false)
  }, [space.tree])

  useEffect(() => {
    const cancel = () => finish(false)
    const key = e => {
      if (gesture.current && e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        cancel()
      }
    }
    window.addEventListener('keydown', key, true)
    window.addEventListener('blur', cancel)
    return () => {
      window.removeEventListener('keydown', key, true)
      window.removeEventListener('blur', cancel)
    }
  }, [])

  function startDrag(e, {axis, path, ratio}) {
    if (gesture.current || !e.isPrimary || e.button !== 0) return
    const bar = e.currentTarget
    e.preventDefault()
    bar.focus({preventScroll: true})
    bar.setPointerCapture(e.pointerId)
    const [coord, size, start, scroll] = axis === 'x'
      ? ['clientX', 'width', 'left', 'scrollLeft']
      : ['clientY', 'height', 'top', 'scrollTop']
    gesture.current = {
      tree: space.tree, path, bar, pointer: e.pointerId, coord, start, scroll, before: surface.current[scroll],
      origin: bar.getBoundingClientRect()[start], from: e[coord], initial: ratio, ratio,
      length: bar.parentElement.getBoundingClientRect()[size] - gutter
    }
  }

  function move(e) {
    const g = gesture.current
    if (g?.pointer !== e.pointerId) return
    g.ratio = clamp(g.initial + (e[g.coord] - g.from) / g.length)
    g.delta = (g.ratio - g.initial) * g.length
    setPreview({path: g.path, ratio: g.ratio})
  }

  function render(node) {
    const {id, axis, path, a, b, ratio} = node
    if (id) {
      const active = space.active === id
      return <div className="vh-track">
        <div className="vh-window">
          <div className="vh-leaf" data-pane={id} data-active={active}>
            <Pane key={id} {...{id, d, pane: space.panes[id], active, act}}/>
          </div>
        </div>
      </div>
    }
    const side = axis === 'x'
    const label = 'Resize panes ' + a.name + ' and ' + b.name
    const tracks = `minmax(${a[axis]}px,${ratio}fr) ${gutter}px minmax(${b[axis]}px,${1-ratio}fr)`
    function resize(bar, value) {
      if (gesture.current || clamp(value) === ratio) return
      act({type: 'resize', path, ratio: clamp(value)})
      requestAnimationFrame(() => bar.scrollIntoView({block: 'nearest', inline: 'nearest'}))
    }
    return <div className="vh-split" style={side ? {gridTemplateColumns: tracks} : {gridTemplateRows: tracks}}>
      {render(a)}
      <div className="vh-divider" role="separator" tabIndex={0} data-path={path}
        data-dragging={preview?.path === path} aria-label={label}
        aria-orientation={side ? 'vertical' : 'horizontal'}
        aria-valuemin={18} aria-valuemax={82} aria-valuenow={Math.round(ratio * 100)}
        title={label + ' · Drag or use arrow keys · Home / End for limits · Double-click to centre'}
        onPointerDown={e => startDrag(e, node)} onPointerMove={move}
        onPointerUp={e => {if (gesture.current?.pointer === e.pointerId) {move(e); finish(true)}}}
        onLostPointerCapture={e => {if (gesture.current?.pointer === e.pointerId) finish(false)}}
        onPointerCancel={e => {if (gesture.current?.pointer === e.pointerId) finish(false)}}
        onDoubleClick={e => resize(e.currentTarget, .5)}
        onBlur={e => {
          if (gesture.current?.key && gesture.current.bar === e.currentTarget) finish(false)
        }}
        onKeyUp={e => {
          const g = gesture.current
          if (g?.key === e.key && g.bar === e.currentTarget) finish(true)
        }}
        onKeyDown={e => {
          const bar = e.currentTarget
          const targets = {Home: .18, End: .82, Enter: .5}
          if (Object.hasOwn(targets, e.key)) {
            e.preventDefault()
            resize(bar, targets[e.key])
            return
          }
          const back = side ? 'ArrowLeft' : 'ArrowUp'
          const forward = side ? 'ArrowRight' : 'ArrowDown'
          if (e.key !== back && e.key !== forward) return
          e.preventDefault()
          // Only a fresh press can start a gesture after cancellation.
          if (!gesture.current && !e.repeat) {
            gesture.current = {tree: space.tree, path, bar, key: e.key, initial: ratio, ratio}
          }
          const g = gesture.current
          if (g?.key !== e.key || g.bar !== bar) return
          const next = clamp(g.ratio + (e.key === back ? -.02 : .02))
          if (next === g.ratio) return
          g.ratio = next
          setPreview({path, ratio: next})
        }}>
        {side ? <GripVertical aria-hidden/> : <GripHorizontal aria-hidden/>}
      </div>
      {render(b)}
    </div>
  }
  return <div ref={surface} className="vh-surface" role="region" aria-label="Canvas panes" tabIndex={0}
    style={{'--vh-min-width': minimum.x + 'px', '--vh-min-height': minimum.y + 'px'}}>
    <div className="vh-tree" style={{minWidth: root.x, minHeight: root.y}}>{render(root)}</div>
  </div>
}

function Thumbnail({space}) {
  function tiles(t, x, y, w, h) {
    if (typeof t === 'string') return <rect key={t} x={x} y={y} width={w} height={h}
      className={space.active === t ? 'vh-lit' : undefined}/>
    const dx = t.axis === 'x' ? w * t.ratio : 0
    const dy = t.axis === 'y' ? h * t.ratio : 0
    return [tiles(t.a, x, y, dx || w, dy || h), tiles(t.b, x + dx, y + dy, w - dx, h - dy)]
  }
  return <svg className="vh-thumbnail" aria-hidden viewBox="0 0 64 44">
    {tiles(space.tree, 0, 0, 64, 44)}
  </svg>
}

const clock = new Intl.DateTimeFormat(undefined, {hour: '2-digit', minute: '2-digit', second: '2-digit'})
const date = new Intl.DateTimeFormat(undefined, {month: 'short', day: 'numeric'})

function Entry({event, pin, pinned, lastCopy, dispatch}) {
  const {space, id, title, at, kind} = event
  const [editing, edit] = useState(false)
  const [confirming, confirmRemoval] = useState(false)
  const unpin = useRef(null)
  const caution = 'vh-caution-' + id
  const pencil = useRef(null)
  const name = pin?.label || title
  const ids = leaves(space.tree)
  const places = ids.map(key => {
    const {nav: {visit}, drawing} = space.panes[key]
    const mode = visit.view === 'map' ? drawing : 'List'
    const place = getPlace(d, visit)?.title || subject(d, visit).title
    return {key, place, mode, overlay: visit.overlay}
  })
  const detail = places.map(p => `${p.key} · ${p.place} · ${p.mode} · ${p.overlay}`).join('\n')
  const toggle = pin ? 'Unpin' : 'Pin'
  function cancelRemoval() {
    confirmRemoval(false)
    unpin.current.focus()
  }
  function endEdit() {
    edit(false)
    pencil.current.focus({preventScroll: true})
  }
  return <div className="vh-entry" data-pinned={pinned ? id : undefined}
    data-event={pinned ? undefined : id} data-kind={kind}
    onBlur={e => {
      if (confirming && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) confirmRemoval(false)
    }}
    onKeyDown={e => {
      if (confirming && e.key === 'Escape') {
        e.stopPropagation()
        cancelRemoval()
      }
    }}>
    <button className="vh-recall" title={'Restore all panes\n' + detail}
      onClick={() => dispatch({type: 'restore', id})}>
      <span className="vh-mini">
        <Thumbnail space={space}/>
        {ids.length === 1 ? '1 pane' : ids.length + ' panes'}
      </span>
      <span className="vh-info">
        <span className="vh-meta"><span>{kind}</span>
          <time dateTime={new Date(at).toISOString()} title={new Date(at).toLocaleString()}>
            {new Date().toDateString() !== new Date(at).toDateString() && date.format(at) + ' '}{clock.format(at)}
          </time>
        </span>
        <span className="vh-sr">Restore </span><strong>{pinned ? name : title}</strong>
        <span className="vh-places">{places.map(({key, place, mode, overlay}) =>
          <span key={key}><b data-current={key === space.active}>{key}</b>
            <span className="vh-sr">{key === space.active && ' active '}</span>{place}
            <span className="vh-sr"> · {mode} · {overlay}</span>
          </span>)}</span>
      </span>
    </button>
    <div className="vh-row-tools">
      <button ref={unpin} className="vh-icon" title={toggle + ' layout'} aria-label={toggle + ' ' + name}
        onClick={() => {
          if (!lastCopy) return dispatch({type: pin ? 'unpin' : 'pin', id})
          if (confirming) return cancelRemoval()
          edit(false)
          confirmRemoval(true)
        }}>
        {pin ? <PinOff aria-hidden/> : <Pin aria-hidden/>}
      </button>
      {pinned && !confirming && <button ref={pencil} className="vh-icon" title={pin.label ? 'Rename' : 'Add name'}
        aria-label={(pin.label ? 'Rename ' : 'Add name to ') + name}
        onClick={() => edit(true)}><Pencil aria-hidden/></button>}
    </div>
    {confirming && <div className="vh-confirm" role="group" aria-label={'Unpin ' + name}>
      <p id={caution}>This layout is no longer in recent history. Removing its last copy can’t be undone.</p>
      <button autoFocus aria-describedby={caution} onClick={cancelRemoval}>Cancel</button>
      <button aria-describedby={caution} onClick={() => dispatch({type: 'unpin', id})}>Remove last copy</button>
    </div>}
    {pinned && !confirming && !editing && !pin.label && <button className="vh-add" onClick={() => edit(true)}>Add name</button>}
    {pinned && editing && <form className="vh-editor" onSubmit={e => {
      e.preventDefault()
      dispatch({type: 'label', id, label: e.currentTarget.elements.label.value.trim()})
      endEdit()
    }} onKeyDown={e => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        endEdit()
      }
    }}>
      <input name="label" aria-label="Pin name" autoFocus maxLength={80} placeholder="Optional name"
        defaultValue={pin.label} onFocus={e => e.target.select()}/>
      <button className="vh-icon" aria-label="Apply name" title="Apply name"><Check aria-hidden/></button>
      <button className="vh-icon" type="button" aria-label="Cancel edit" title="Cancel edit" onClick={endEdit}><X aria-hidden/></button>
    </form>}
  </div>
}

function Drawer({events, pins, dispatch, close}) {
  const [filter, setFilter] = useState('All')
  const [expanded, expand] = useState(true)
  const shown = filter === 'All' ? events : events.filter(event => event.kind === filter)
  const byId = new Map(pins.map(pin => [pin.id, pin]))
  const heading = useRef(null)
  const dismiss = useRef(null)
  useLayoutEffect(() => {dismiss.current.focus()}, [])
  function removePin(action) {
    if (action.type === 'unpin') heading.current.focus({preventScroll: true})
    dispatch(action)
  }
  return <div className="vh-drawer" role="region" aria-label="Workspace history">
    <div className="vh-heading">
      <h2><History aria-hidden/>History</h2>
      <button ref={dismiss} className="vh-icon" aria-label="Close history" title="Close history (Esc)" onClick={close}>
        <X aria-hidden/>
      </button>
    </div>
    <div className="vh-log">
      <div className="vh-explain">Personal views in this browser. Restore all panes without changing models or running commands. Later visits stay in history.</div>
      <h3><button className="vh-pins" ref={heading} aria-expanded={expanded}
        onClick={() => expand(!expanded)}><Pin aria-hidden/>Pinned <span>{pins.length}</span><ChevronDown aria-hidden/></button></h3>
      {expanded && pins.map(pin => <Entry key={pin.id} event={pin} pin={pin} pinned
        lastCopy={!events.some(event => event.id === pin.id)} dispatch={removePin}/>)}
      {expanded && !pins.length && <div className="vh-empty">Pin any layout to find it here. Names are optional.</div>}
      <h3>Recent <span>{shown.length}</span><span className="vh-limit">80 events total · 8 latest layouts protected · 12 pins</span></h3>
      <div className="vh-filters" role="group" aria-label="Filter recent history">
        {kinds.map(kind => <button key={kind} aria-pressed={filter === kind}
          onClick={() => setFilter(kind)}>{kind}</button>)}
      </div>
      {shown.map(event => <Entry key={event.id} event={event} pin={byId.get(event.id)} dispatch={dispatch}/>)}
      {!shown.length && <div className="vh-empty">No {filter === 'All' ? '' : filter.toLowerCase()} events yet.</div>}
    </div>
  </div>
}

function App() {
  const {space, events, pins, warning, canRecover, act, epoch} = useHistory(d)
  const [open, show] = useState(false)
  const [notice, notify] = useState(null)
  const history = useRef(null)
  const surface = useRef(null)
  const ids = leaves(space.tree)
  const id = space.active
  const full = ids.length === 4
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => notify(null), 2200)
    return () => clearTimeout(timer)
  }, [notice])

  function close() {
    show(false)
    history.current.focus({preventScroll: true})
  }
  function dispatch(action) {
    if (action.type === 'pin' && pins.length >= 12) {
      notify({text: 'Unpin a layout to make room'})
      return
    }
    act(action)
    if (action.type === 'restore') close()
    notify({text: {
      pin: 'Layout pinned', unpin: 'Layout unpinned', restore: 'Workspace restored',
      label: action.label ? 'Pin renamed' : 'Name removed'
    }[action.type]})
  }
  function focus(key) {
    show(false)
    act({type: 'focus', id: key})
    surface.current.querySelector(`[data-pane="${key}"]`).scrollIntoView({block: 'nearest', inline: 'nearest'})
  }
  return <div className="vh-shell" onKeyDown={e => {
    if (open && e.key === 'Escape' && !e.defaultPrevented) close()
  }}>
    <div className="vh-bar" role="banner">
      <div className="vh-brand"><Layers3 aria-hidden/><span>Multiverse</span><small>Local PoC</small></div>
      <div className="vh-controls" role="group" aria-label="Active pane">
        <span className="vh-caption">Pane</span>
        {ids.map(key => <button key={key} className="vh-letter" aria-label={'Focus pane ' + key}
          aria-pressed={key === id} title={'Focus pane ' + key} onClick={() => focus(key)}>{key}</button>)}
      </div>
      <div className="vh-controls" role="group" aria-label={'Arrange pane ' + id} onClick={() => show(false)}>
        <button aria-label="Split right" disabled={full} title={full ? 'Four panes open' : 'Split pane ' + id + ' to the right'}
          onClick={() => act({type: 'split', id, axis: 'x'})}><Columns2 aria-hidden/><span>Split right</span></button>
        <button aria-label="Split below" disabled={full} title={full ? 'Four panes open' : 'Split pane ' + id + ' below'}
          onClick={() => act({type: 'split', id, axis: 'y'})}><Rows2 aria-hidden/><span>Split below</span></button>
        <button aria-label="Close pane" disabled={ids.length === 1}
          title={ids.length === 1 ? 'Keep one pane open' : 'Close pane ' + id}
          onClick={() => act({type: 'close', id})}><X aria-hidden/><span>Close pane</span></button>
      </div>
      <span className="vh-hint">Drag a divider to resize · History tracks your views</span>
      <div className="vh-memory">
        <button aria-label="Pin current layout" title="Pin current layout" onClick={() => dispatch({type: 'pin'})}>
          <Pin aria-hidden/><span>Pin layout</span>
        </button>
        <button className="vh-history" ref={history} aria-label="History" aria-expanded={open}
          title="History" onClick={() => show(!open)}><History aria-hidden/>History</button>
      </div>
      <span className="vh-sr" role="status">{ids.length} {ids.length === 1 ? 'pane' : 'panes'} open. Pane {id} active.</span>
    </div>
    {warning && <div className="vh-warning">
      <AlertTriangle aria-hidden/>
      <span role="alert" id="vh-warning-text">{warning}
        {canRecover && ' Resuming keeps the unreadable original in a separate local backup and continues with this session.'}
      </span>
      {canRecover && <button aria-label="Resume local history" aria-describedby="vh-warning-text"
        onClick={() => {
          history.current.focus()
          act({type: 'recover'})
        }}>Resume local history</button>}
    </div>}
    <div className="vh-workspace">
      {open && <Drawer {...{events, pins, dispatch, close}}/>}
      <div className="vh-stage" onPointerDownCapture={() => show(false)} onFocusCapture={() => show(false)}>
        <Surface key={epoch} {...{space, act, surface}}/>
      </div>
    </div>
    <div role="status" className="vh-notice">{notice?.text}</div>
  </div>
}

createRoot(document.getElementById('app')).render(<App/>)
