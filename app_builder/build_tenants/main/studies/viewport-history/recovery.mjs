// From build_tenants/main run node studies/viewport-history/recovery.mjs [index.html]
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

const url = pathToFileURL(process.argv[2] ?? 'dist/multiverse-lab/viewport-history/index.html').href
let browser
const external = [], errors = []
const button = (root,name) => root.getByRole('button',{name,exact:true})
const storage = p => p.evaluate(() => ({...localStorage}))

async function fresh(test) {
  const p = await browser.newPage({
    offline:true, serviceWorkers:'block', reducedMotion:'reduce', viewport:{width:1680,height:1050}
  })
  p.setDefaultTimeout(5000)
  p.context().on('request', r => {
    if (r.url() !== url && !r.url().startsWith('data:')) external.push(r.url())
  })
  p.on('websocket', s => external.push(s.url()))
  p.on('pageerror', e => errors.push(e.message))
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  try {
    await p.goto(url)
    const bar = p.getByRole('separator')
    await bar.waitFor()
    const keys = Object.keys(await storage(p))
    assert.equal(keys.length,1)
    const [key] = keys
    assert.match(key,/^multiverse\.viewport-history\./)
    const read = async () => JSON.parse(await p.evaluate(k => localStorage.getItem(k),key))
    return await test({p,bar,key,read})
  } finally {
    await p.close()
  }
}

async function damaged({p,bar,key}) {
  const original = '  {"broken":"☁"\r\n'
  const seeded = {[key]:original, unrelated:'keep me'}
  await p.evaluate(values => Object.assign(localStorage,values),seeded)
  await p.reload()
  const resume = button(p,'Resume local history')
  await resume.waitFor()
  assert.deepEqual(await storage(p),seeded)
  await bar.press('ArrowRight')
  assert.equal(await bar.getAttribute('aria-valuenow'),'52')
  assert.deepEqual(await storage(p),seeded)
  await resume.press('Enter')
  await resume.waitFor({state:'hidden'})
  const recovered = await storage(p)
  const backups = Object.keys(recovered).filter(k => !(k in seeded))
  assert.deepEqual(backups,[key+'.damaged'])
  const check = async () => {
    const {[key]:active,...rest} = await storage(p)
    assert.deepEqual(rest,{unrelated:seeded.unrelated,[backups[0]]:original})
    return JSON.parse(active)
  }
  assert.equal((await check()).space.tree.ratio,.52)
  await bar.press('ArrowRight')
  const saved = await check()
  assert.equal(Math.round(saved.space.tree.ratio*100),54)
  await p.reload()
  assert.equal(await bar.getAttribute('aria-valuenow'),'54')
  assert.equal(await resume.count(),0)
  assert.deepEqual(await check(),saved)
  const second = '  {"different": [42,\n'
  const damagedAgain = {...await storage(p),[key]:second}
  await p.evaluate(([k,value]) => localStorage.setItem(k,value),[key,second])
  await p.reload()
  await resume.waitFor()
  assert.deepEqual(await storage(p),damagedAgain)
  await bar.press('ArrowLeft')
  await resume.press('Enter')
  await resume.waitFor({state:'hidden'})
  const resumed = await storage(p)
  const added = Object.keys(resumed).filter(k => !(k in damagedAgain))
  assert.equal(added.length,1)
  assert.deepEqual(resumed,{...damagedAgain,[key]:resumed[key],[added[0]]:second})
  assert.equal(JSON.parse(resumed[key]).space.tree.ratio,.48)
  await p.reload()
  assert.equal(await bar.getAttribute('aria-valuenow'),'48')
  assert.equal(await resume.count(),0)
  assert.deepEqual(await storage(p),resumed)
  return {backupExact:true,ratio:54,secondBackupExact:true,secondRatio:48}
}

async function keyboardResize({p,bar,read}) {
  const opening = await read()
  await bar.focus()
  const start = await bar.boundingBox()
  for (const value of [52,54,56]) {
    await p.keyboard.down('ArrowRight')
    assert.equal(await bar.getAttribute('aria-valuenow'),String(value))
    assert.deepEqual(await read(),opening)
  }
  assert.ok((await bar.boundingBox()).x > start.x)
  await p.keyboard.up('ArrowRight')
  const saved = await read()
  assert.equal(saved.events.length,opening.events.length+1)
  assert.equal(saved.events[0].kind,'Layout')
  assert.deepEqual(saved.events[0].space,saved.space)
  assert.equal(Math.round(saved.space.tree.ratio*100),56)
  for (const interrupt of ['Escape','blur']) {
    await bar.focus()
    await p.keyboard.down('ArrowLeft')
    assert.equal(await bar.getAttribute('aria-valuenow'),'54')
    if (interrupt === 'blur') await button(p,'History').focus()
    else await p.keyboard.press(interrupt)
    await p.keyboard.up('ArrowLeft')
    assert.equal(await bar.getAttribute('aria-valuenow'),'56')
    assert.deepEqual(await read(),saved)
  }
  await p.reload()
  assert.equal(await bar.getAttribute('aria-valuenow'),'56')
  assert.deepEqual(await read(),saved)
  return {downs:3,layouts:1,ratio:56,escape:true,blur:true}
}

async function retention({p,bar,read}) {
  const pane = p.locator('[data-pane="A"]')
  const opening = await read()
  await button(p,'Pin current layout').press('Enter')
  const [pin] = (await read()).pins
  assert.deepEqual(pin,{...opening.events[0],label:''})
  for (let i=1;i<=9;i++) {
    await bar.press('ArrowRight')
    assert.equal(Number(await bar.getAttribute('aria-valuenow')),50+2*i)
  }
  const before = await read()
  assert.equal(before.events.length,10)
  const layouts = before.events.slice(0,8)
  for (let i=0;i<28;i++) {
    await button(pane,'View settings').press('Enter')
    await pane.getByRole('combobox',{name:'Overlay'}).selectOption(i%2 ? 'Structure' : 'Evidence')
    await button(pane,i%2 ? 'Terrain' : 'Operations').press('Enter')
    await p.keyboard.press('Escape')
    await button(pane,'Minimap').press('Enter')
  }
  const full = await read()
  assert.equal(+full.events[0].id - before.events[0].id,84)
  assert.equal(full.events.length,80)
  assert.deepEqual(full.events.filter(e => e.kind === 'Layout'),layouts)
  assert.ok(!full.events.some(e => e.id === pin.id))
  assert.deepEqual(full.pins,[pin])
  await p.reload()
  await button(p,'History').press('Enter')
  const row = p.locator('[data-pinned="'+pin.id+'"]')
  assert.equal(await row.locator('strong').innerText(),pin.title)
  await button(p,'Layout').press('Enter')
  assert.deepEqual(await p.locator('[data-event]').evaluateAll(rows => rows.map(r => r.dataset.event)),
    layouts.map(e => e.id))
  await row.locator('.vh-recall').press('Enter')
  assert.equal(await bar.getAttribute('aria-valuenow'),'50')
  const restored = await read()
  assert.deepEqual(restored.space,opening.space)
  assert.deepEqual(restored.events[0].space,opening.space)
  assert.equal(restored.events.length,80)
  // Recall consumes one recent slot while the eight older layouts stay protected.
  assert.deepEqual(restored.events.slice(1),[...full.events.slice(0,71),...layouts])
  await button(p,'History').press('Enter')
  const unpin = row.getByRole('button',{name:/^Unpin /})
  const remove = button(row,'Remove last copy')
  await unpin.press('Enter')
  await remove.waitFor()
  assert.deepEqual(await read(),restored)
  await button(row,'Cancel').press('Enter')
  assert.equal(await remove.count(),0)
  assert.deepEqual(await read(),restored)
  await unpin.press('Enter')
  await remove.press('Enter')
  assert.equal(await row.count(),0)
  await p.reload()
  await bar.waitFor()
  assert.deepEqual(await read(),{...restored,pins:[]})
  return {actions:84,layouts:layouts.length,events:full.events.length,recall:true,cancel:true,removed:true}
}

async function ambiguity({p,read}) {
  const pane = p.locator('[data-pane="A"]')
  const subject = () => pane.locator('.vp-pane').getAttribute('data-subject')
  const query = pane.getByRole('searchbox')
  const initial = await subject()
  const choices = []
  for (let i=0;i<2;i++) {
    await button(pane,'Find a subject').press('Enter')
    await query.fill('Energy terminal')
    const matches = pane.locator('[data-target]').filter({has:p.locator('b',{hasText:/^Energy terminal$/})})
    assert.equal(await matches.count(),2)
    const before = await read()
    await query.press('Enter')
    assert.equal(await subject(),initial)
    assert.deepEqual(await read(),before)
    const choice = matches.nth(i)
    choices.push(await choice.getAttribute('data-target'))
    await choice.press('Enter')
    assert.equal(await subject(),choices[i])
    await button(pane,'Back').press('Enter')
    assert.equal(await subject(),initial)
  }
  assert.deepEqual(choices.sort(),['machine/terminal','terminal'])
  await button(pane,'Find a subject').press('Enter')
  await query.fill('terminal')
  await query.press('Enter')
  assert.equal(await subject(),'terminal')
  return choices
}

try {
  browser = await chromium.launch({headless:true})
  const keyboard = await fresh(keyboardResize)
  const recovery = await fresh(damaged)
  const history = await fresh(retention)
  const subjects = await fresh(ambiguity)
  assert.deepEqual(external,[])
  assert.deepEqual(errors,[])
  console.log(JSON.stringify({chromium:browser.version(),keyboard,recovery,history,subjects,external:0,errors:0}))
} catch (error) {
  console.log(JSON.stringify({failed:error.message.slice(0,300),at:error.stack.split('\n').find(s => s.includes('recovery.mjs:')),external,errors}))
  process.exitCode = 1
} finally {
  await browser?.close()
}
