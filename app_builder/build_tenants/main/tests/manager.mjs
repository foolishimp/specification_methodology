// Composed operation in contracts/ux/REVIEW.md. REQ-MODEL-001..004,
// REQ-COMPOSE-003/004 and REQ-UX-001 for the fixed G7 sample only.
// Run after building the offline preview with node --test tests/manager.mjs.
import {test,before,after} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {storageKey} from '../code/storage.ts'

const entry=new URL('../dist/index.html',import.meta.url).href
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>{await browser?.close()})

async function open(t){
  const ctx=await browser.newContext({offline:true,serviceWorkers:'block'})
  const errors=[]
  ctx.on('request',r=>{if(r.method()!=='GET'||r.url()!==entry)errors.push(r.url())})
  ctx.on('weberror',e=>errors.push(e.error().message))
  ctx.on('page',p=>p.on('websocket',s=>errors.push(s.url())))
  await ctx.addInitScript(()=>document.addEventListener('securitypolicyviolation',e=>{
    if(e.violatedDirective.startsWith('connect-src'))throw Error('Unexpected connection to '+e.blockedURI)
  }))
  t.after(async()=>{
    await ctx.close()
    assert.deepEqual(errors,[],'Unexpected network action or page error')
  })
  const p=await ctx.newPage()
  p.setDefaultTimeout(3500)
  await p.goto(entry)
  return p
}

const click=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'}).click()
const records=p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),storageKey)
const details=p=>p.locator('main .details').innerText()
const focus=async(p,id)=>assert.equal(await p.evaluate(()=>document.activeElement.id),id)
async function identity(p,name,id){
  assert.equal(await p.locator('#heading').innerText(),name)
  const meta=await p.locator('.subject .meta').innerText()
  assert.match(meta,/Revision A/)
  assert.ok(meta.includes(id),meta)
}
async function composition(p){
  await click(p.getByRole('navigation',{name:'World models'}),'Gas settlement')
  await identity(p,'Gas settlement','WM-08')
}

test('Gas settlement links purpose, supporting assumption and entities to the same case',async t=>{
  const p=await open(t)
  await composition(p)
  await click(p,/^Teleology/)
  await focus(p,'section-Algorithm')
  const contract=await details(p)
  assert.match(contract,/proposed gas payable.*independent review/i)
  assert.match(contract,/Both branches join on G7/)
  assert.match(contract,/Proposed USD payable, date and review state/)
  assert.match(contract,/Local simulation only.*No trade or STDO Builder request/)
  assert.deepEqual(await p.locator('.details .source').allTextContents(),[
    'Obligations Rev A','Batch capacity Rev A','Case locking Rev A','Human review Rev A'
  ])
  await click(p,'Overview')
  await click(p,/^Epistemology/)
  await focus(p,'section-Evidence')
  const evidence=await details(p)
  assert.match(evidence,/same confirmed delivery and buyer/)
  assert.match(evidence,/WM-08 \/ A · Process office/)
  assert.match(evidence,/Assumption[\s\S]*G7-MAP.*Before run[\s\S]*same confirmation G7/)
  await click(p,'Trace the entities')
  await focus(p,'section-Ontology')
  const entities=await details(p)
  assert.match(entities,/Case\s*→ identifies →\s*Delivery G7/)
  assert.match(entities,/Decision\s*→ reviews →\s*Case revision/)
  await click(p,/^Decision.*reviews/)
  await focus(p,'section-Evidence')
  assert.equal(await details(p),evidence)
  assert.equal(await records(p),null)
})

test('Both settlement branches reach the same G7 record and return to the original run step',async t=>{
  const p=await open(t)
  await click(p,'App Builder')
  await click(p,'Run & save')
  const snapshot=await records(p)
  assert.equal(snapshot.runs[0].steps.filter(step=>step.key==='delivery').length,1)
  await p.locator('#step-3').click()
  await identity(p,'Obligations','WM-04')
  await click(p,'Consumers')
  await p.locator('#consumer-case').click()
  const confirmations=[]
  for(const [key,name,id,source] of [
    ['fixing','Price fixings','WM-02',/FX-01.*15:55[\s\S]*Selected at 16:00/],
    ['calendar','Settlement calendar','WM-03',/CAL-A[\s\S]*Tuesday 10 is open/]
  ]){
    await identity(p,'Gas settlement','WM-08')
    await click(p,'Algorithm')
    await p.locator('#input-amount').click()
    await identity(p,'Obligations','WM-04')
    await click(p,'Algorithm')
    assert.match(await details(p),/same case, day and buyer/)
    await p.locator('#input-'+key).click()
    await identity(p,name,id)
    await click(p,/^Evidence/)
    assert.match(await details(p),source)
    await click(p,'Algorithm')
    await p.locator('#input-delivery').click()
    await identity(p,'Confirmations','WM-01')
    await click(p,/^Evidence/)
    const confirmation=await details(p)
    assert.match(confirmation,/Run 1 · G7 · 16:00 UTC[\s\S]*G7 · 15:30 UTC[\s\S]*Buyer B.*1,250 MMBtu/)
    confirmations.push(confirmation)
    await click(p,'Consumers')
    assert.match(await details(p),/Through other models[\s\S]*Gas settlement[\s\S]*Saved runs with this pin \(1\)/)
    await p.locator('#consumer-case').click()
  }
  assert.equal(confirmations[0],confirmations[1])
  await click(p,/Return to G7/)
  await focus(p,'step-3')
  assert.deepEqual(await records(p),snapshot)
})

test('Missing fixing blocks settlement while the independent date remains available',async t=>{
  const p=await open(t)
  await click(p,'App Builder')
  await p.getByLabel('Price → obligation').selectOption('missing')
  await click(p,'Run & save')
  const snapshot=await records(p)
  assert.deepEqual(snapshot.runs[0].steps.map(s=>[s.key,s.status]),[
    ['delivery','ok'],['fixing','blocked'],['calendar','ok'],['amount','blocked']
  ])
  await p.locator('#step-1').click()
  assert.match(await details(p),/FX-01[\s\S]*removed from this scenario/i)
  await click(p,'Consumers')
  await p.locator('#consumer-case').click()
  await identity(p,'Gas settlement','WM-08')
  assert.match(await p.locator('.example').innerText(),/Tue, 10 Mar[\s\S]*Unknown[\s\S]*16:05/)
  await click(p,'Algorithm')
  assert.match(await details(p),/G7 example\s*Incomplete/)
  await p.locator('#input-amount').click()
  await click(p,'Algorithm')
  assert.match(await details(p),/G7 example\s*Unknown/)
  await click(p,/Return to G7/)
  await focus(p,'step-1')
  assert.deepEqual(await records(p),snapshot)
})

test('A descriptive settlement draft cannot replace a publication or change a saved run',async t=>{
  const p=await open(t)
  await click(p,'App Builder')
  await click(p,'Run & save')
  const original=await records(p)
  await composition(p)
  await click(p,'Algorithm')
  const source=await details(p)
  await click(p,'Compare')
  const dialog=p.getByRole('dialog')
  assert.match(await dialog.innerText(),/one published revision and no local drafts/)
  await click(dialog,'New revision')
  await p.locator('#edit-purpose').fill(' ')
  await click(dialog,'Save draft')
  await focus(p,'edit-purpose')
  assert.match(await dialog.innerText(),/name and purpose/i)
  assert.deepEqual(await records(p),original)
  await p.locator('#edit-purpose').fill('Model a different review procedure')
  await dialog.getByLabel('Attach supporting evidence').fill('G7-MAP needs owner review')
  const tabs=dialog.getByRole('navigation',{name:'Draft sections'})
  await click(tabs,'Algorithm')
  await p.locator('#edit-output').fill('Alternative decision summary')
  await click(tabs,'Check changes')
  const check=await dialog.innerText()
  assert.match(check,/Purpose and limits · Changed/)
  assert.match(check,/Output and units · Changed/)
  assert.match(check,/No publication will be requested.*cannot execute/)
  assert.equal(await dialog.getByRole('button',{name:/publish|submit|execute/i}).count(),0)
  await click(dialog,'Save draft')
  const saved=await records(p)
  assert.deepEqual(saved.runs,original.runs)
  assert.equal(saved.drafts.length,1)
  assert.deepEqual(saved.drafts[0].base,{key:'case',rev:'A'})
  await click(p,'Compare')
  const diff=await dialog.innerText()
  assert.match(diff,/Descriptive edits cannot override.*G7-MAP needs owner review/)
  assert.match(diff,/Proposed USD payable, date and review state[\s\S]*Alternative decision summary/)
  await click(dialog,'Keep current pin')
  await focus(p,'compare')
  assert.equal(await details(p),source)
  await p.reload()
  await composition(p)
  await click(p,'Revisions')
  assert.equal(await p.locator('.details .fact').count(),1)
  assert.match(await details(p),/Revision A[\s\S]*Local drafts[\s\S]*Gas settlement · D2[\s\S]*workflow is disconnected/)
  assert.deepEqual(await records(p),saved)
})
