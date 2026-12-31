// From build_tenants/main run node studies/viewport-history/browser.mjs [output-directory]
// MV_SINGLE_PROCESS=1 selects the restricted macOS Chromium launch.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const lab = fileURLToPath(new URL('../../dist/multiverse-lab/', import.meta.url))
const files = {
  navigation: join(lab, 'self-build/world/index.html'),
  play: join(lab, 'one-world/index.html'),
  study: join(resolve(process.argv[2] ?? join(lab, 'viewport-history')), 'index.html')
}
if (process.argv.length > 3) throw Error('Usage: node studies/viewport-history/browser.mjs [output-directory]')
const args = process.env.MV_SINGLE_PROCESS === '1' ? ['--no-zygote','--single-process','--disable-gpu'] : []
const report = {
  started: new Date().toISOString(), node: process.version, args, study: files.study,
  offline: true, reducedMotion: 'reduce',
  viewport: {width: 1680, height: 1050}, sessions: [], unexpected: [], steps: []
}
const sha = x => createHash('sha256').update(x).digest('hex')
const hashFile = async path => sha(await readFile(path))
const digest = value => sha(JSON.stringify(value)).slice(0, 16)

async function inputs() {
  const dir = new URL('../navigation-calculus-5/', import.meta.url)
  const names = (await readdir(dir)).filter(n => /\.(jsx|mjs|css)$/.test(n)).sort()
  const lines = await Promise.all(names.map(async n => (await hashFile(new URL(n, dir))) + '  ' + n + '\n'))
  const baseline = {
    sources: sha(lines.join('')), dataset: await hashFile(join(lab, 'self-build/world/dataset.json')),
    navigation: await hashFile(files.navigation), play: await hashFile(files.play)
  }
  assert.equal(names.length, 41)
  assert.deepEqual(baseline, {
    sources: '649542b1ee9be827a1b20386b02dd27fec758927b1d444b3aeb1d6bc4eaa0ecd',
    dataset: '3e11d404ecaeda4a3d09c479997eceaef50c286116c51e32abbc4fdefad39422',
    navigation: '52db0a64006d784d35ae424f70d176a92f4ec0a573344760e6bb00096afbfccc',
    play: '1171607a0ada15a61bdb549175a77ff298bd549a729c5d88151bc7ff1d4b2292'
  })
  return {...baseline, study: await hashFile(files.study), browser: await hashFile(new URL(import.meta.url))}
}

const button = (root, name) => root.getByRole('button', {name, exact: typeof name === 'string'})
const click = (root, name) => button(root, name).click()
const settled = async p => {
  await p.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))))
  await p.locator('.sky[data-moving="yes"]').waitFor({state: 'hidden'})
}

// Each new context launches a separate browser. Only the restart case reuses a profile.
// DevTools observes the browser's storage events without patching the application.
async function session(dir, fixture, name, walk, beforeLoad) {
  const url = pathToFileURL(files[fixture]).href
  const log = {name, loads: 0, writes: []}
  const started = Date.now()
  report.at = name
  report.sessions.push(log)
  const context = await chromium.launchPersistentContext(join(dir, fixture), {
    args, offline: true, reducedMotion: 'reduce', viewport: report.viewport,
    acceptDownloads: false, serviceWorkers: 'block'
  })
  try {
    report.chromium = context.browser().version()
    const page = context.pages()[0]
    page.setDefaultTimeout(4500)
    const issue = detail => report.unexpected.push({name, detail})
    context.on('request', r => {
      if (r.url() === url && r.method() === 'GET') log.loads++
      else if (!r.url().startsWith('data:')) issue(r.method() + ' ' + r.url().slice(0, 150))
    })
    context.on('page', () => issue('extra page'))
    page.on('pageerror', e => issue(e.message))
    page.on('console', m => { if (m.type() === 'error') issue(m.text().slice(0, 200)) })
    page.on('requestfailed', r => issue(r.failure().errorText))
    page.on('websocket', () => issue('websocket'))
    page.on('download', () => issue('download'))
    page.on('dialog', async dialog => { issue(dialog.message()); await dialog.dismiss() })
    const cdp = await context.newCDPSession(page)
    await cdp.send('DOMStorage.enable')
    for (const op of ['ItemAdded','ItemUpdated','ItemRemoved','ItemsCleared']) {
      cdp.on('DOMStorage.domStorage' + op, ({storageId, key, newValue}) => {
        if (!log.storageKey) log.storageKey = key
        if (key !== log.storageKey) issue('second key ' + key)
        const write = {op, hash: newValue && sha(newValue).slice(0, 16)}
        log.writes.push(write)
        if (!storageId.isLocalStorage || !newValue) issue(op + ' ' + key)
        if (fixture === 'study' && newValue) {
          if (!key.startsWith('multiverse.viewport-history.v1.')) issue('unexpected key ' + key)
          if (name === 'corrupt') return
          try {
            const data = JSON.parse(newValue)
            write.event = data.events[0]?.id
            write.active = data.space.active
          } catch {
            issue('invalid write')
          }
        }
      })
    }
    if (beforeLoad) await page.addInitScript(beforeLoad.script, beforeLoad.data)
    await page.goto(url)
    await page.evaluate(() => document.fonts.ready)
    assert.ok(await page.evaluate(() => !navigator.onLine && matchMedia('(prefers-reduced-motion: reduce)').matches))
    const value = await walk(page, log)
    assert.equal(page.url(), url)
    assert.equal(log.loads, ['walk','restart'].includes(name) ? 2 : 1)
    assert.deepEqual(report.unexpected, [])
    return value
  } finally {
    await context.close()
    log.closed = true
    log.durationMs = Date.now() - started
  }
}

async function navigation(p) {
  const find = async id => {
    await p.locator('button.search').click()
    await p.getByRole('searchbox').fill(id)
    await p.locator('.results button').filter({has: p.locator('small').filter({hasText: id + ' ·'})}).first().click()
    await settled(p)
  }
  const sky = p.locator('.sky')
  const surface = () => sky.getAttribute('data-surface')
  await find('regional')
  const earlier = await surface()
  assert.equal(earlier, 'regional')
  await click(p, 'Personal HUD')
  await p.getByLabel('HUD layout name').fill('Morning')
  await click(p, 'Save layout')
  await click(p, 'Done')
  await find('payable')
  await click(p, 'Zoom in')
  await settled(p)
  const later = await surface()
  const camera = await sky.getAttribute('data-camera')
  assert.notEqual(earlier, later)
  await click(p, 'Personal HUD')
  await click(p, 'Recall layout Morning')
  await settled(p)
  assert.equal(await surface(), later)
  assert.equal(await sky.getAttribute('data-camera'), camera)
  assert.equal(await sky.count(), 1)
  await click(p.locator('nav'), 'Back')
  await settled(p)
  assert.equal(await surface(), earlier)
  await find('payable')
  assert.equal(await surface(), later)
  report.navigation = {dataset: 'T-039', earlier, later, afterHudRecall: await surface(),
    canvases: await sky.count(), splitButtons: await button(p, /split/i).count(),
    manualSaves: 1, names: 1, result: 'HUD recall retained the later surface and zoom. Back revisited the earlier surface, then Find returned to the later one'}
}

async function play(p) {
  await p.getByLabel('Your prediction before revealing the record').fill('Scripted fixture')
  await click(p, 'Record prediction & investigate')
  const split = button(p, /Split view/)
  await split.click()
  assert.ok(await split.isDisabled())
  const a = p.getByRole('region', {name: 'Visit A'})
  const b = p.getByRole('region', {name: 'Visit B'})
  const settings = a.getByText('Visit settings')
  await settings.click()
  await a.getByLabel('Time mode A').selectOption('pinned')
  await settings.click()
  await click(b, 'Activate visit B')
  await click(p, '17:32')
  const times = async () => Promise.all([a,b].map(async pane => (await pane.innerText()).match(/History through (\d+:\d+)/)?.[1]))
  const earlier = await times()
  assert.deepEqual(earlier, ['17:00','17:32'])
  const menu = p.getByText('Arrangement', {exact: true})
  await menu.click()
  await click(p, 'Save arrangement')
  await menu.click()
  await click(p, '17:08')
  const later = await times()
  assert.deepEqual(later, ['17:00','17:08'])
  await menu.click()
  await click(p, 'Reopen saved, paused')
  await menu.click()
  assert.equal(await p.locator('.pane svg,.pane .inspector').count(), 0)
  await click(p, 'Reopen local evidence')
  assert.deepEqual(await times(), earlier)
  await click(b, 'Activate visit B')
  await click(p, '17:08')
  assert.deepEqual(await times(), later)
  report.play = {dataset: 'G7 close', earlier, later, thirdDisabled: true,
    separators: await p.getByRole('separator').count(), manualSaves: 1, names: 0,
    result: 'Reopened paused, required fresh evidence, selected later time again manually'}
}


const pane = (p, id) => p.locator('[data-pane="' + id + '"]')
const bar = (p, path) => p.locator('[role=separator][data-path="' + path + '"]')
const row = (p, id, pinned = false) => p.locator('[data-' + (pinned ? 'pinned' : 'event') + '="' + id + '"]')
const enter = (root, name) => button(root, name).press('Enter')
const kinds = ['Layout','Navigation','Representation','Investigation','Simulation']

// Sample the native renderer, including the placed occurrence and actual camera.
// Separate this observation from storage so stale images cannot pass on JSON alone.
async function observe(p) {
  await settled(p)
  return p.evaluate(() => {
    const rect = el => {
      const {x,y,width,height} = el.getBoundingClientRect()
      return [x,y,width,height]
    }
    const ids = [...document.querySelectorAll('[id]')].map(el => el.id)
    if (new Set(ids).size !== ids.length) throw Error('Duplicate DOM ids')
    const entries = [...document.querySelectorAll('.vh-leaf')].map(leaf => {
      const get = selector => leaf.querySelector(selector)
      const {surface,subject,drawing,overlay,view} = get('.vp-pane').dataset
      const sky = get('.sky')
      const selected = get('.sky button.selected[data-pick]')
      const body = sky || get('.list ol')
      if (!body?.checkVisibility() || !body.clientWidth || !body.clientHeight) throw Error('Missing pane content')
      return [leaf.dataset.pane, {
        rect: rect(leaf), active: leaf.dataset.active === 'true', surface, subject,
        drawing, overlay, view, renderer: get('.vp-board').dataset.renderer,
        path: get('.vp-context').title, simulation: get('.vp-case')?.innerText ?? null,
        camera: sky?.dataset.camera ?? null, region: sky?.dataset.surface ?? null,
        pick: selected?.dataset.pick ?? null, marks: body.querySelectorAll('button').length,
        back: !get('button[aria-label="Back"]').disabled
      }]
    })
    return Object.fromEntries(entries)
  })
}

function checkSpace(space, seen) {
  assert.deepEqual(Object.keys(seen).sort(), Object.keys(space.panes).sort())
  for (const [id, instance] of Object.entries(space.panes)) {
    const ui = seen[id], v = instance.nav.visit
    assert.equal(ui.active, id === space.active)
    assert.equal(ui.back, !!instance.nav.back.length)
    assert.deepEqual([ui.surface, ui.overlay, ui.view, ui.drawing],
      [v.surface, v.overlay, v.view, instance.drawing])
    if (v.view === 'map') {
      assert.equal(ui.region, v.surface)
      assert.equal(ui.renderer, instance.drawing)
      assert.ok(ui.camera.split(',').map(Number).every(Number.isFinite))
      if (ui.pick) assert.equal(ui.pick, v.pick)
    } else assert.equal(ui.renderer, 'List')
  }
  // Compare sibling rectangles recursively. Fraction excludes the measured gap.
  function bounds(node) {
    if (typeof node === 'string') return seen[node].rect
    const a = bounds(node.a), b = bounds(node.b)
    const i = node.axis === 'x' ? 0 : 1
    const size = i + 2
    assert.ok(b[i] > a[i] + a[size], 'Separate panes and a usable divider')
    assert.equal(a[1-i], b[1-i])
    // A nested Chromium grid can lose 1/64 CSS pixel per fractional track.
    assert.ok(Math.abs(a[3-i] - b[3-i]) < .05, 'Misaligned split')
    assert.ok(Math.abs(a[size] - node.ratio * (a[size] + b[size])) < 1, 'Split ratio differs by a pixel or more')
    const union = [...a]
    union[size] = b[i] + b[size] - a[i]
    return union
  }
  bounds(space.tree)
}

const read = p => p.evaluate(() => {
  const keys = Object.keys(localStorage)
  if (!keys.length) return null
  if (keys.length !== 1 || !keys[0].startsWith('multiverse.viewport-history.v1.')) throw Error('Unexpected local storage')
  return JSON.parse(localStorage.getItem(keys[0]))
})

// Every step compares the entire previous chronological prefix, including nested Back stacks.
function journey(p, log, initial) {
  let state = initial
  async function step(title, kind, action, id) {
    report.at = title
    const before = state
    const writes = log.writes.length
    await action()
    const ui = await observe(p)
    state = await read(p)
    const added = kind ? 1 : 0
    if (kind && kind !== 'Layout') assert.deepEqual(state.pins, before.pins)
    if (digest(state) === digest(before)) {
      assert.equal(log.writes.length, writes, 'Unexpected write on ' + title)
    } else {
      assert.ok(log.writes.length > writes, 'Missing storage event on ' + title)
      assert.equal(log.writes.at(-1).hash, digest(state), 'Last write differs from readback')
    }
    assert.equal(state.events.length, before.events.length + added, title)
    assert.deepEqual(state.events.slice(added), before.events, 'Rewritten history at ' + title)
    const event = state.events[0]
    if (kind) {
      assert.equal(event.kind, kind, title)
      assert.deepEqual(event.space, state.space)
      assert.equal(event.id, String(Number(before.events[0].id) + 1), title)
      assert.ok(event.title && Number.isSafeInteger(event.at))
    }
    if (id) {
      assert.equal(state.space.active, id)
      assert.deepEqual(state.space.tree, before.space.tree)
      for (const key of Object.keys(before.space.panes)) {
        if (key !== id) assert.deepEqual(state.space.panes[key], before.space.panes[key], 'Peer drift in ' + key)
      }
    }
    checkSpace(state.space, ui)
    assert.equal(await p.getByRole('alert').count(), 0)
    report.steps.push({title, event: kind ? event.id : null, kind, active: state.space.active,
      panes: Object.keys(ui).join(''), space: digest(state.space), writes: log.writes.length})
    return {state, event, ui}
  }
  return {step, current: () => state}
}

async function drag(p, target, dx, dy, preview) {
  const {x,y,width,height} = await target.boundingBox()
  const startX = x + width/2, startY = y + height/2
  await p.mouse.move(startX, startY)
  await p.mouse.down()
  try {
    await p.mouse.move(startX + dx, startY + dy, {steps: 8})
    if (preview) await preview()
  } finally {
    await p.mouse.up()
  }
}

async function resize(p, walk, path, delta, cancel = false) {
  const target = bar(p, path)
  const vertical = (await target.getAttribute('aria-orientation')) === 'vertical'
  const coordinate = vertical ? 'x' : 'y'
  const origin = (await target.boundingBox())[coordinate]
  const before = walk.current()
  const {state} = await walk.step((cancel ? 'Cancel ' : 'Drag ') + coordinate, cancel ? null : 'Layout',
    () => drag(p, target, vertical ? delta : 0, vertical ? 0 : delta, async () => {
      await settled(p)
      const moved = (await target.boundingBox())[coordinate] - origin
      assert.ok(Math.abs(moved - delta) < 1, 'Live divider missed pointer')
      assert.deepEqual(await read(p), before, 'Preview wrote a workspace before release')
      if (cancel) await p.keyboard.press('Escape')
    }))
  assert.deepEqual(state.space.panes, before.space.panes)
  if (cancel) assert.deepEqual(state, before)
  const moved = (await target.boundingBox())[coordinate] - origin
  assert.ok(Math.abs(moved - (cancel ? 0 : delta)) < 1, 'Divider missed pointer')
  return state.space.tree
}

async function filters(p, events) {
  await enter(p, 'History')
  const drawer = p.getByRole('region', {name: 'Workspace history'})
  report.disclosure = await drawer.locator('.vh-explain').innerText()
  assert.match(report.disclosure, /no model changes or commands|without changing models or running commands/i)
  for (const kind of [...kinds, 'All']) {
    await enter(drawer, kind)
    const expected = events.filter(e => kind === 'All' || kind === e.kind)
    assert.ok(expected.length, 'Missing ' + kind)
    assert.deepEqual(await drawer.locator('[data-event]').evaluateAll(rows =>
      rows.map(r => [r.dataset.event, r.dataset.kind])), expected.map(e => [e.id,e.kind]))
  }
  await p.keyboard.press('Escape')
  assert.ok(await button(p, 'History').evaluate(el => document.activeElement === el))
}

async function restore(p, walk, checkpoint, pinned = false) {
  const {event, ui} = checkpoint
  await enter(p, 'History')
  if (!pinned) assert.equal(await row(p, event.id).locator('strong').innerText(), event.title)
  const after = await walk.step('Recall ' + (pinned ? 'pin ' : 'event ') + event.id, 'Layout',
    () => row(p, event.id, pinned).locator('.vh-recall').press('Enter'))
  assert.deepEqual(after.state.space, event.space)
  assert.deepEqual(after.ui, ui)
  if (pinned) assert.ok(after.state.pins.some(pin => pin.id === event.id))
  assert.ok(await button(p, 'History').evaluate(el => document.activeElement === el))
}


async function find(root, target) {
  await enter(root, 'Find a subject')
  const query = root.getByRole('searchbox')
  await query.fill(target)
  assert.equal(await root.locator('[data-target]').first().getAttribute('data-target'), target)
  await query.press('Enter')
}

async function choose(root, tool, field, value) {
  await root.locator('[data-tool="' + tool + '"]').click()
  const panel = root.getByRole('dialog')
  if (value) {
    const combo = panel.getByRole('combobox', {name: field, exact: true})
    await combo.selectOption(value)
    assert.equal(await combo.inputValue(), value)
  } else await enter(panel, field)
  await enter(panel, 'Close')
}

async function cameraActions(p, walk) {
  const map = pane(p, 'A').locator('.sky')
  const original = await observe(p)
  const camera = () => walk.current().space.panes.A.nav.visit
  const start = camera()
  const pan = await walk.step('Pan in eight moves', 'Navigation', async () => {
    await drag(p, map, 34, 23)
    // Let the native gesture writer flush before checking the final snapshot.
    await p.waitForFunction(x => JSON.parse(localStorage.getItem(localStorage.key(0))).space.panes.A.nav.visit.x !== x, start.x)
  }, 'A')
  assert.notEqual(pan.ui.A.camera, original.A.camera)
  assert.deepEqual(pan.ui.B, original.B)
  const moved = camera()
  assert.notDeepEqual([moved.x,moved.y], [start.x,start.y])
  const zoom = await walk.step('Zoom in three wheel ticks', 'Navigation', async () => {
    await map.hover()
    for (let i = 0; i < 3; i++) await p.mouse.wheel(0, -100)
    // The native wheel sequence ends at 700 ms of idle.
    await p.waitForTimeout(750)
  }, 'A')
  assert.ok(camera().z > moved.z)
  assert.notEqual(zoom.ui.A.camera, pan.ui.A.camera)
  assert.deepEqual(zoom.ui.B, original.B)
  assert.doesNotMatch(JSON.stringify(zoom.state), /"gesture":/)
  report.camera = [original,pan.ui,zoom.ui].map(ui => ui.A.camera)
}

async function exercise(p, log) {
  const a = pane(p,'A'), b = pane(p,'B')
  const opening = await observe(p)
  assert.deepEqual([opening.A.surface, opening.B.surface], ['atlas','terminal'])
  assert.ok(opening.A.active && !opening.B.active)
  const initial = await read(p)
  checkSpace(initial.space, opening)
  assert.equal(await p.locator('.sky:visible').count(), 2)
  assert.equal(initial.events.length, 1)
  const [opened] = initial.events
  assert.deepEqual([opened.id, opened.kind, opened.title], ['1', 'Layout', 'Opened workspace'])
  assert.ok(Number.isSafeInteger(opened.at))
  assert.deepEqual(opened.space, initial.space)
  assert.deepEqual(initial.pins, [])
  assert.deepEqual(log.writes.map(w => [w.op, w.event, w.hash]), [['ItemAdded', '1', digest(initial)]])
  const walk = journey(p, log, initial)
  const {step, current} = walk
  const split = async (direction, from, to) => {
    const before = current().space
    const {state} = await step('Split ' + from + ' ' + direction, 'Layout', () => enter(p, 'Split ' + direction))
    assert.equal(state.space.active, to)
    assert.deepEqual(state.space.panes, {...before.panes, [to]: before.panes[from]})
    return state.space.tree
  }
  await step('Focus B', null, () => enter(p, 'Focus pane B'), 'B')
  assert.deepEqual(current().space, {...initial.space, active: 'B'})
  const single = await step('Close B', 'Layout', () => click(p, 'Close pane'))
  assert.deepEqual(single.state.space, {tree: 'A', active: 'A', panes: {A: initial.space.panes.A}})
  assert.ok(await button(p, 'Close pane').isDisabled())
  await restore(p, walk, {event: opened, ui: opening})
  await restore(p, walk, single)
  assert.deepEqual(current().events.map(e => e.id), ['4','3','2','1'])
  assert.deepEqual(current().pins, [])
  report.firstClose = {opening, single: single.ui, manualSaves: 0, requiredNames: 0}
  await step('Regional energy', 'Navigation', () => find(a,'regional'), 'A')
  const audit = await step('Select R7 audit occurrence', 'Navigation',
    () => a.locator('.sky button[data-pick="audit-copy"]').click(), 'A')
  assert.equal(audit.ui.A.pick, 'audit-copy')
  assert.deepEqual(await split('right','A','B'), {axis:'x',a:'A',b:'B',ratio:0.5})

  const root = bar(p,'')
  for (const [key, ratio, changed] of [['Home',.18,true], ['ArrowLeft',.18,false],
    ['End',.82,true], ['ArrowRight',.82,false], ['Enter',.5,true]]) {
    await step('Divider ' + key, changed ? 'Layout' : null, () => root.press(key))
    assert.equal(current().space.tree.ratio, ratio)
    assert.equal(await root.getAttribute('aria-valuenow'), String(ratio * 100))
  }
  await resize(p, walk, '', -74, true)
  const pair = await resize(p, walk, '', -98)
  await step('B finds Proposed payable', 'Navigation', () => find(b,'payable'), 'B')
  await step('B draws Operations', 'Representation', () => choose(b,'view','Operations'), 'B')
  const scenario = await step('B later settlement', 'Simulation',
    () => choose(b,'trial','Settlement case','later'), 'B')
  assert.equal(scenario.ui.B.subject, 'payable')
  await step('A evidence', 'Investigation', () => choose(a,'view','Overlay','Evidence'), 'A')
  await step('A time', 'Simulation', () => choose(a,'trial','Knowledge time','420'), 'A')
  await step('Ordered text', 'Representation', () => choose(a,'view','List'), 'A')
  const items = a.locator('.list ol li [data-focus]')
  report.orderedText = await items.evaluateAll(nodes => nodes.map(n => n.dataset.focus))
  assert.deepEqual(report.orderedText, ['site:terminal-copy','site:audit-copy','site:r8','site:r9'])
  assert.equal(await items.nth(1).getAttribute('aria-pressed'), 'true')
  await step('Return to map', 'Representation', () => choose(a,'view','Map'), 'A')
  await cameraActions(p, walk)
  const earlier = {event: current().events[0], ui: await observe(p)}
  assert.equal(earlier.ui.A.pick, 'audit-copy')
  assert.equal(earlier.ui.B.drawing, 'Operations')
  assert.ok(earlier.ui.A.simulation && earlier.ui.B.simulation)
  assert.equal(earlier.event.space.tree.ratio, pair.ratio)
  assert.deepEqual(current().pins, [])

  // Change both originals. Otherwise the shell could keep live instances and only
  // reconstruct missing leaves, passing a superficial comparison after recall.
  assert.match(earlier.ui.A.simulation, /12:07:00/)
  assert.match(earlier.ui.B.simulation, /16:10 copy/)
  assert.equal(earlier.ui.A.overlay, 'Evidence')
  await step('A changes overlay', 'Investigation', () => choose(a,'view','Overlay','Owner'), 'A')
  await step('A changes time', 'Simulation', () => choose(a,'trial','Knowledge time','300'), 'A')
  await step('A drills up', 'Navigation', () => enter(a,'Drill up'), 'A')
  await step('A explores Oil', 'Navigation', () => find(a,'oil'), 'A')
  await step('B draws Process', 'Representation', () => choose(b,'view','Process'), 'B')
  await step('B changes case', 'Simulation', () => choose(b,'trial','Settlement case','original'), 'B')
  await step('Move root by keyboard', 'Layout', () => root.press('ArrowRight'))
  assert.ok(Math.abs(current().space.tree.ratio - pair.ratio - .02) < 1e-8)
  const three = await split('below','B','C')
  assert.deepEqual(three.b, {axis:'y',ratio:.5,a:'B',b:'C'})
  await step('Move nested divider', 'Layout', () => bar(p,'b').press('ArrowDown'))
  assert.equal(current().space.tree.b.ratio, .52)
  await resize(p, walk, 'b', 60, true)
  await resize(p, walk, 'b', 54)
  await step('C switches to Multiverse', 'Navigation', () => find(pane(p,'C'),'mv'), 'C')
  const four = await split('right','C','D')
  assert.deepEqual(four.b.b, {axis:'x',ratio:.5,a:'C',b:'D'})
  const later = await step('D switches to Harbour', 'Navigation', () => find(pane(p,'D'),'harbour'), 'D')
  assert.equal(new Set(Object.values(later.ui).map(v => v.surface)).size, 4)
  assert.equal(await p.locator('.sky:visible').count(), 4)
  assert.notEqual(later.ui.A.surface, earlier.ui.A.surface)
  assert.notEqual(later.ui.B.simulation, earlier.ui.B.simulation)
  assert.notEqual(later.ui.B.drawing, earlier.ui.B.drawing)
  assert.notEqual(four.ratio, pair.ratio)
  for (const name of ['Split right', 'Split below']) {
    const control = button(p,name)
    assert.ok(await control.isDisabled())
    const r = await control.boundingBox()
    await p.mouse.click(r.x+r.width/2, r.y+r.height/2)
  }
  assert.deepEqual(await read(p), later.state)
  assert.deepEqual(await observe(p), later.ui)
  report.refusedFifth = true
  report.at = 'Category filters'
  await filters(p, current().events)
  await restore(p, walk, earlier)
  const origin = earlier.event.space.panes.B.nav
  assert.ok(origin.back.length >= 2)
  const back = await step('B Back after recall', 'Navigation', () => enter(b,'Back'), 'B')
  assert.deepEqual(back.state.space.panes.B.nav, {...origin, visit:origin.back.at(-1), back:origin.back.slice(0,-1)})
  report.backFocus = await b.evaluate(el => el.contains(document.activeElement) && document.activeElement.dataset.focus)
  assert.equal(report.backFocus, 'site:payable')
  assert.notEqual(back.ui.B.simulation, earlier.ui.B.simulation)
  await restore(p, walk, later)
  report.recovery = {manualSaves: 0, requiredNames: 0, earlier: earlier.ui, later: later.ui,
    earlierTree: pair, tree: four, earlierId: earlier.event.id, laterId: later.event.id}

  await enter(p,'History')
  const pinned = await step('Pin earlier event unnamed', null, () => enter(row(p, earlier.event.id), /^Pin /))
  assert.deepEqual(pinned.state.pins, [{...earlier.event, label: ''}])
  const pin = row(p,earlier.event.id,true)
  await enter(pin,'Add name')
  const input = pin.getByLabel('Pin name')
  await input.fill('Morning operations')
  const named = await step('Name later', null, () => input.press('Enter'))
  assert.deepEqual(named.state.pins, [{...earlier.event,label:'Morning operations'}])
  await p.keyboard.press('Escape')
  await step('Focus C', null, () => enter(p,'Focus pane C'))
  const target = current().space
  const captured = await step('Pin focused workspace', 'Layout', () => enter(p,'Pin current layout'))
  assert.deepEqual(captured.event.space, target)
  assert.deepEqual(captured.state.pins[0], {...captured.event,label:''})
  await step('Close C', 'Layout', () => click(p, 'Close pane'))
  await restore(p, walk, captured, true)
  const persisted = {state: current(), ui: await observe(p)}
  const count = log.writes.length
  report.at = 'Reload'
  await p.reload()
  await p.evaluate(() => document.fonts.ready)
  await verifyOpen(p, persisted)
  assert.equal(log.writes.length, count)
  report.reload = digest(persisted.state)
  return {earlier, captured, persisted}
}

async function verifyOpen(p, expected) {
  assert.deepEqual(await read(p), expected.state)
  assert.deepEqual(await observe(p), expected.ui)
  await enter(p,'History')
  assert.equal(await p.locator('[data-pinned]').count(), expected.state.pins.length)
  assert.equal(await p.locator('[data-event]').count(), expected.state.events.length)
  assert.ok(await p.locator('[data-pinned] strong').filter({hasText: 'Morning operations'}).isVisible())
  await p.keyboard.press('Escape')
}

async function reopen(p, log, {earlier, captured, persisted}) {
  report.at = 'Restart'
  await verifyOpen(p, persisted)
  assert.deepEqual(log.writes, [])
  report.restart = digest(await read(p))
  const walk = journey(p, log, persisted.state)
  await restore(p, walk, earlier, true)
  await enter(p, 'History')
  for (const {event} of [earlier, captured]) {
    const pinned = row(p, event.id, true)
    await walk.step('Unpin ' + event.id, null, () => enter(pinned, /^Unpin /))
    assert.equal(await pinned.count(), 0)
    assert.equal(await row(p,event.id).count(), 1)
  }
  await p.keyboard.press('Escape')
  const final = walk.current()
  assert.deepEqual(final.pins, [])
  await p.reload()
  await p.evaluate(() => document.fonts.ready)
  await settled(p)
  assert.deepEqual(await read(p), final)
  assert.deepEqual(await observe(p), earlier.ui)
  report.events = Object.fromEntries(kinds.map(kind => [kind, final.events.filter(e => e.kind === kind).length]))
  report.retained = final.events.length
}

// Only these fresh profiles get injected inputs. Damage an old snapshot while
// leaving the live tree and newest event intact to challenge history validation.
async function faults(dir, good) {
  const key = 'multiverse.viewport-history.v1.' + good.revision
  const damaged = structuredClone(good)
  damaged.events.at(-1).space.tree = 'Z'
  for (const [name, value] of [['denied',null], ['corrupt','{broken'], ['badSnapshot',JSON.stringify(damaged)]]) {
    await session(join(dir, name), 'study', name, async (p, log) => {
      const warning = p.getByRole('alert')
      await warning.waitFor()
      const text = await warning.innerText()
      assert.match(text, name === 'denied' ? /storage unavailable/i : /invalid|damaged/i)
      assert.match(text, /only in this session/i)
      const original = await observe(p)
      assert.deepEqual(Object.keys(original), ['A','B'])
      await click(p, 'Split below')
      assert.equal(await p.locator('.sky:visible').count(), 3)
      await click(p,'History')
      assert.deepEqual(await p.locator('[data-event]').evaluateAll(rows =>
        rows.map(r => [r.dataset.event, r.dataset.kind])), [['2','Layout'], ['1','Layout']])
      assert.equal(await row(p,'1').locator('strong').innerText(), 'Opened workspace')
      await row(p,'1').locator('.vh-recall').click()
      assert.deepEqual(await observe(p), original)
      assert.ok(await warning.isVisible())
      if (value) assert.equal(await p.evaluate(k => localStorage.getItem(k), key), value)
      assert.equal(log.writes.length, value ? 1 : 0)
      report[name] = text
    }, {
      data: {key, value},
      script: ({key, value}) => {
        if (value) localStorage.setItem(key, value)
        else Object.defineProperty(window, 'localStorage', {
          get() { throw new DOMException('Denied', 'SecurityError') }
        })
      }
    })
  }
}

const temporary = await mkdtemp(join(tmpdir(), 'viewport-history-'))
try {
  report.hashes = await inputs()
  report.playwright = JSON.parse(await readFile(new URL('../../node_modules/playwright/package.json',import.meta.url))).version
  await session(temporary,'navigation','T-039', navigation)
  await session(temporary,'play','A/B Play', play)
  const saved = await session(temporary,'study','walk', exercise)
  await session(temporary,'study','restart', (page, log) => reopen(page, log, saved))
  await faults(temporary, saved.persisted.state)
  assert.deepEqual(await inputs(), report.hashes)
  assert.deepEqual(report.unexpected, [])
  delete report.at
  report.result = 'passed'
} catch (error) {
  report.result = 'failed'
  report.error = error.stack.slice(0, 3000)
  process.exitCode = 1
} finally {
  await rm(temporary, {recursive:true, force:true, maxRetries:3})
  report.profilesRemoved = true
  report.finished = new Date().toISOString()
  console.log(JSON.stringify(report, null, 2))
}
