import React, {memo, useLayoutEffect, useMemo, useRef, useState} from 'react'
import {
  Activity, ArrowLeft, ArrowRight, ArrowUp, ChevronDown, ChevronRight,
  FlaskConical, Globe2, Info, Layers3, List, Map as MapIcon, Mountain,
  Search, Workflow, X
} from 'lucide-react'
import {MapView, ListView, Reading, styleFor} from '../navigation-calculus-5/Map.jsx'
import {getPlace, pathOf, projection, questions, subject} from '../navigation-calculus-5/navigation.mjs'
import {machineView} from '../navigation-calculus-5/runtime.mjs'
import {changeMode, modes} from '../navigation-calculus-5/detail.mjs'
import {atlas} from '../navigation-calculus-5/geometry.mjs'
import {drawings} from '../navigation-calculus-5/presentation.mjs'

const renderIcons = {Terrain: Mountain, Process: Workflow, Operations: Activity}
const panels = {find: 'Find a subject', view: 'View settings', details: 'Details', trial: 'Local case'}

function Tool({name, children, ...props}) {
  return <button type="button" title={name} aria-label={name} {...props}>{children}</button>
}

function pathLabels(d, path) {
  return path.map(step => getPlace(d, step).title || subject(d, step).title)
}

// Find resolves a canonical subject. The inspector follows the actual placement path.
function Finder({d, send}) {
  const [query, setQuery] = useState('')
  const index = useMemo(() => Object.values(d.nodes).map(n => {
    const parent = pathLabels(d, pathOf(d, n.id).slice(0, -1)).join(' › ')
    const fields = [n.id, n.title, n.kind, parent, n.owner, n.summary, n.children.length ? 'hierarchy' : '']
    return {n, parent, terms: fields.join(' ').toLowerCase()}
  }), [d])
  const q = query.trim().toLowerCase()
  const words = q.split(/\s+/)
  const rank = ({n}) => n.id.toLowerCase() === q ? 0 : n.title.toLowerCase() === q ? 1 :
    n.title.toLowerCase().includes(q) ? 2 : n.id.toLowerCase().includes(q) ? 3 : 4
  const matches = q ? index.filter(item => words.every(word => item.terms.includes(word)))
    .sort((a, b) => rank(a) - rank(b)) : []
  // An exact ID or title wins only if it has no equally ranked peer.
  const needsChoice = matches.length > 1 &&
    (rank(matches[0]) > 1 || rank(matches[0]) === rank(matches[1]))
  function result({n, parent}) {
    return <button key={n.id} className="vp-row" data-target={n.id}
      onKeyDown={e => {if (e.key === 'Enter' && e.repeat) e.preventDefault()}}
      onClick={() => send({type: 'find', id: n.id})}>
      <span className="vp-dot" style={{background: styleFor(d, n).colour}}/>
      <span><b>{n.title}</b>
        <small>{parent || n.kind} · {n.id}</small>
      </span><ChevronRight/>
    </button>
  }
  const renderId = id => result(index.find(item => item.n.id === id))
  return <>
    <label className="vp-query"><Search/>
      <input type="search" placeholder="World, subject, path or ID" aria-label="Find a subject"
        value={query} onChange={e => setQuery(e.target.value)}
        onKeyDown={e => {
          if (e.nativeEvent.isComposing || !q || !matches.length) return
          if (e.key !== 'ArrowDown' && e.key !== 'Enter') return
          e.preventDefault()
          if (e.repeat) return
          if (e.key === 'Enter' && !needsChoice) {
            send({type: 'find', id: matches[0].n.id})
          } else {
            e.currentTarget.closest('.vp-panel').querySelector('[data-target]').focus()
          }
        }}/>
    </label>
    <div className="vp-scroll" key={q}>
      {q ? <>
        <div className="vp-caption" role="status">
          {matches.length} {matches.length === 1 ? 'match' : 'matches'}
          {needsChoice && ' · Choose by path or ID'}
        </div>
        {matches.length ? matches.map(result) : <p>Try a shorter name or clear the search to browse worlds.</p>}
      </> : <>
        <div className="vp-caption">Worlds</div>
        {d.nodes[d.root].children.map(p => renderId(p.ref))}
        <div className="vp-caption">Explore</div>
        {['project/self-build', 'terminal', 'regional', 'g7', 'replay'].map(renderId)}
      </>}
    </div>
  </>
}

function Settings({d, pane, send, change}) {
  const {nav, drawing, prefs, preference} = pane
  const {visit: v} = nav
  return <div className="vp-scroll">
    <div className="vp-options" role="group" aria-label="Perspective">
      <button aria-pressed={v.view === 'map'} onClick={() => send({type: 'pivot', view: 'map'})}><MapIcon/>Map</button>
      <button aria-pressed={v.view === 'list'} onClick={() => send({type: 'pivot', view: 'list'})}><List/>List</button>
    </div>
    {v.view === 'map' && <>
      <div className="vp-caption">Renderer</div>
      <div className="vp-options" role="group" aria-label="Canvas renderer">
        {drawings.map(name => {
          const Icon = renderIcons[name]
          return <button key={name} aria-pressed={drawing === name}
            onClick={() => change({drawing: name})}><Icon/>{name}</button>
        })}
      </div>
    </>}
    <label className="vp-field">Overlay
      <select aria-label="Overlay" value={v.overlay} onChange={e => send({type: 'overlay', value: e.target.value})}>
        {questions.map(name => <option key={name}>{name}</option>)}
      </select>
    </label>
    {v.view === 'map' && <>
      <label className="vp-field">Detail
        <select aria-label="Detail" value={prefs.mode} onChange={e => change({
          prefs: changeMode(atlas(d, nav.positions), v, prefs, e.target.value)
        })}>
          {modes.filter(name => name !== 'Custom').map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label className="vp-field">Scroll input
        <select aria-label="Scroll input" value={preference} onChange={e => change({preference: e.target.value})}>
          <option value="auto">Auto</option><option value="mouse">Mouse</option><option value="trackpad">Trackpad</option>
        </select>
      </label>
      <p>Drag or use arrow keys to pan. Pinch or press + and − to zoom. Press 0 to fit this region.</p>
      {drawing === 'Process' && <p>Solid arrows show inputs. Dashed arrows show references.</p>}
    </>}
  </div>
}

function CasePanel({machine, send}) {
  const {panel, controls, values} = machine
  return <div className="vp-scroll" data-testid={panel.id}>
    <small>{panel.title}</small>
    {controls.map(c => {
      const update = value => send({type: c.branch ? 'branch' : 'seek', [c.key]: value})
      const value = values[c.key]
      if (c.buttons) return <div key={c.key}>
        <div className="vp-caption">{c.label}</div>
        <div className="vp-options" role="group" aria-label={c.label}>
          {c.options.map(([key, label]) => <button key={key} aria-pressed={value === key}
            onClick={() => update(key)}>{label}</button>)}
        </div>
      </div>
      if (c.toggle) return <label className="vp-check" key={c.key}>
        <input type="checkbox" checked={value} onChange={e => update(e.target.checked)}/>{c.label}
      </label>
      return <label className="vp-field" key={c.key}>{c.label}
        <select aria-label={c.label} value={value} onChange={e => update(c.options[e.target.selectedIndex][0])}>
          {c.options.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
    })}
    <div className="vp-readout" role="status"><Reading result={panel.primary}/></div>
    {panel.related.map(([label, result]) => <div key={label}><small>{label}</small><Reading result={result}/></div>)}
    {panel.notes.map((note, i) => <p key={i}>{note}</p>)}
    <small>{panel.foot}</small>
    {panel.trace && <pre>{panel.trace}</pre>}
    {panel.details?.map(([title, text]) => <details key={title}><summary>{title}</summary><pre>{text}</pre></details>)}
    <p>Personal observation only. No model changes or live commands.</p>
  </div>
}

function Inspector({d, v, n, send, machine, showCase}) {
  const place = getPlace(d, v)
  const path = [d.nodes[d.root].title, ...pathLabels(d, v.path)]
  return <div className="vp-scroll">
    <div className="vp-route" aria-label="Current path">
      {path.map((name, depth) => <React.Fragment key={depth}>
        {depth > 0 && <ChevronRight/>}
        {depth < v.path.length
          ? <button onClick={() => send({type: 'up', depth})}>{name}</button>
          : place ? <button onClick={() => send({type: 'select', pick: null})}>{name}</button> : <span>{name}</span>}
      </React.Fragment>)}
    </div>
    <strong>{n.title}</strong>
    <small>{n.kind} · {n.owner} · rev {n.revision}</small>
    {v.via && <small>From {d.nodes[v.via.from].title} · {v.via.label}</small>}
    {place && n.children.length > 0 &&
      <button className="vp-row" onClick={() => send({type: 'enter'})}>Enter {place.title || n.title}<ArrowRight/></button>}
    {machine && <button className="vp-row" onClick={showCase}><FlaskConical/>Local case<ChevronRight/></button>}
    {v.overlay !== 'Structure' && <div className="vp-readout"><small>{v.overlay}</small><Reading result={projection(d, v, n)}/></div>}
    <p>{n.summary}</p>
    <small>{n.provenance?.label ?? 'Unknown basis'}{n.provenance?.gap && ' · ' + n.provenance.gap}</small>
    <details><summary>Source and identity</summary>
      <code>{n.id}</code><code>{n.source}</code>
      {place && <code>Placement · {place.id}</code>}
      {n.evidence.map((item, i) => <div key={i}><b>{item.title}</b><p>{item.detail}</p><code>{item.source}</code></div>)}
    </details>
    {n.links.length > 0 && <div className="vp-caption">Connections · {n.links.length}</div>}
    {n.links.map(link => <button className="vp-row" key={link.id} data-link={link.id}
      onClick={() => send({type: 'follow', id: link.id})}>
      <span><small>{link.label}{link.kind !== 'relation' && ' · ' + link.kind}</small>
        <b>{d.nodes[link.to].title}</b><small>{link.to}</small>
      </span><ArrowRight/>
    </button>)}
    {!place && n.children.length > 0 && <div className="vp-caption">In this region</div>}
    {!place && n.children.map(p => <button key={p.id} className="vp-row"
      onClick={() => send({type: d.nodes[p.ref].children.length ? 'enter' : 'select', pick: p.id})}>
      <span>{p.title || d.nodes[p.ref].title}</span><ChevronRight/>
    </button>)}
  </div>
}

// Native Terrain mounts its SVG definitions again when zoom returns to the atlas.
// Scope only the two paint servers and their references inside this map.
function useLocalRelief(board, id, view) {
  useLayoutEffect(() => {
    const space = board.current.querySelector('.space')
    if (!space) return
    function scope(svg) {
      if (!svg.matches?.('svg.relief')) return
      for (const def of svg.querySelectorAll('defs > [id]')) {
        if (!['inlet', 'ripples'].includes(def.id)) continue
        const fill = svg.querySelector('[fill="url(#' + def.id + ')"]')
        def.id = 'vp-' + id + '-' + def.id
        fill?.setAttribute('fill', 'url(#' + def.id + ')')
      }
    }
    for (const svg of space.querySelectorAll('svg.relief')) scope(svg)
    const observer = new MutationObserver(records => {
      for (const record of records) record.addedNodes.forEach(scope)
    })
    observer.observe(space, {childList: true})
    return () => observer.disconnect()
  }, [board, id, view])
}

function caseLabel({controls, values}) {
  return controls.map(c => {
    if (c.toggle) return values[c.key] ? null : 'Incomplete inbox'
    return c.options.find(([key]) => key === values[c.key])[1]
  }).filter(Boolean).join(' · ')
}

export const Pane = memo(function Pane({id, d, pane, active, act}) {
  const {nav, drawing, prefs, preference} = pane
  const v = nav.visit, place = getPlace(d, v), n = subject(d, v)
  const path = [d.nodes[d.root].title, ...pathLabels(d, v.path)]
  const title = place ? place.title || n.title : path.at(-1)
  const context = (place ? path : path.slice(0, -1)).join(' › ')
  const machine = useMemo(() => machineView(d, v, n), [d, v.cases, v.via, n])
  const [panel, setPanel] = useState(null)
  const popup = useRef(null), opener = useRef(null), board = useRef(null), list = useRef(null)
  const navigate = useRef(false)
  const Icon = v.view === 'list' ? List : renderIcons[drawing]
  const renderer = v.view === 'list' ? 'List' : drawing
  useLocalRelief(board, id, v.view)

  function activate() {
    if (!active) act({type: 'focus', id})
  }
  function send(action) {
    activate()
    if (['back', 'up', 'enter', 'follow', 'find'].includes(action.type) ||
        (panel === 'details' && action.type === 'select')) {
      navigate.current = true
      setPanel(null)
    }
    act({type: 'nav', id, action})
  }
  const change = patch => act({type: 'view', id, patch})
  function toggle(name) {
    return {
      'aria-expanded': panel === name,
      'aria-haspopup': 'dialog',
      'data-tool': name,
      onClick: e => {
        opener.current = e.currentTarget
        setPanel(panel === name ? null : name)
      }
    }
  }
  function close() {
    setPanel(null)
    opener.current?.focus({preventScroll: true})
  }

  useLayoutEffect(() => {
    if (!panel) return
    if (!active) {
      setPanel(null)
      return
    }
    const box = popup.current
    const first = box.querySelector('input[type=search]') || box
    first.focus({preventScroll: true})
    function outside(e) {
      if (!box.contains(e.target) && !opener.current?.contains(e.target)) setPanel(null)
    }
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('focusin', outside, true)
    return () => {
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('focusin', outside, true)
    }
  }, [panel, active])

  useLayoutEffect(() => {
    if (!navigate.current) return
    navigate.current = false
    const selected = board.current.querySelector('[aria-pressed=true][data-focus]')
    const target = selected || board.current.querySelector('.sky, .list li button')
    target?.focus({preventScroll: true})
  })

  // Reveal the selection on recall without scrolling the surrounding split tree.
  useLayoutEffect(() => {
    const box = list.current
    if (!box) return
    const row = box.querySelector('.chosen')
    if (!row) {
      box.scrollTop = v.listScroll
      return
    }
    function reveal() {
      const top = row.offsetTop - box.scrollTop
      if (top < 0 || top + Math.min(48, row.offsetHeight) > box.clientHeight) {
        box.scrollTop = Math.max(0, row.offsetTop - 4)
      }
    }
    reveal()
    const observer = new ResizeObserver(reveal)
    observer.observe(box)
    return () => observer.disconnect()
  }, [v.view, v.surface, v.pick, v.overlay, v.listScroll])

  return <div className="vp-pane" role="region" aria-label={'Pane ' + id + ' · ' + title}
    data-surface={v.surface} data-subject={n.id} data-drawing={drawing} data-overlay={v.overlay}
    data-view={v.view} data-current={active}
    onPointerDownCapture={activate} onFocusCapture={activate}
    onKeyDown={e => {
      if (e.key === 'Escape' && panel) {
        e.stopPropagation()
        e.preventDefault()
        close()
      }
    }}>
    <div className="vp-bar">
      <span className="vp-letter" title={'Pane ' + id}>{id}</span>
      <Tool name="Back" disabled={!nav.back.length} onClick={() => send({type: 'back'})}><ArrowLeft/></Tool>
      <Tool name="All worlds" onClick={() => send({type: 'find', id: d.root})}><Globe2/></Tool>
      {v.path.length > 0 &&
        <Tool name="Drill up" title={'Up to ' + path.at(-2)} onClick={() => send({type: 'up'})}><ArrowUp/></Tool>}
      <Tool name="Find a subject" className="vp-context" title={'Switch world or find a subject · ' + [...path, place && title].filter(Boolean).join(' › ')}
        {...toggle('find')}>
        <span aria-live="polite"><small>{context || 'Overview'}</small><b>{title}</b></span><Search/>
      </Tool>
      {place && n.children.length > 0 &&
        <Tool name={'Enter ' + title} className="vp-enter" onClick={() => send({type: 'enter'})}>
          <span>Enter</span><ChevronRight/>
        </Tool>}
      <Tool name="View settings" title={'Renderer and overlay · ' + renderer + ' · ' + v.overlay}
        className="vp-settings" data-tagged={v.overlay !== 'Structure'} {...toggle('view')}>
        <Icon/><span>{renderer}<small>{v.overlay}</small></span><ChevronDown/>
      </Tool>
      <Tool name="Details" title={'Details, connections and source · ' + title} {...toggle('details')}>
        <Info/><span className="vp-wide">Details</span>
      </Tool>
    </div>
    {machine && <button className="vp-case" {...toggle('trial')}
      aria-label={'Local case · ' + machine.panel.title + ' · ' + caseLabel(machine) + ' · ' + machine.panel.primary.value}
      title={'Local case · ' + machine.context.summary + ' · ' + machine.panel.primary.value}>
      <FlaskConical/><b>{machine.panel.id === 'recovery' ? 'Replay' : 'Simulation'}</b>
      <span>{caseLabel(machine)}</span>
      <strong aria-live="polite">{machine.panel.primary.value}</strong><ChevronDown/>
    </button>}
    <div className="board vp-board" ref={board} data-renderer={renderer} data-motion="Instant">
      <div className="stars"/>
      {v.view === 'map'
        ? <MapView d={d} drawing={drawing} instant state={nav} send={send}
          mode={false} prefs={prefs} setPrefs={prefs => change({prefs})}
          preference={preference} setPreference={preference => change({preference})}/>
        : <ListView d={d} state={nav} send={send} listRef={list}/>}
    </div>
    {panel && <div className="vp-panel" ref={popup} role="dialog" tabIndex={-1}
      aria-label={panels[panel]} data-panel={panel}>
      <div className="vp-panel-title">
        {panel === 'find' ? <Search/> : panel === 'view' ? <Layers3/> : panel === 'trial' ? <FlaskConical/> : <Info/>}
        <b>{panels[panel]}</b>
        <Tool name="Close" onClick={close}><X/></Tool>
      </div>
      {panel === 'find' && <Finder d={d} send={send}/>}
      {panel === 'view' && <Settings d={d} pane={pane} send={send} change={change}/>}
      {panel === 'trial' && machine && <CasePanel machine={machine} send={send}/>}
      {panel === 'details' && <Inspector d={d} v={v} n={n} send={send} machine={machine} showCase={() => setPanel('trial')}/>}
    </div>}
  </div>
})
