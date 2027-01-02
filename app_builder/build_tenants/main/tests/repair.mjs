// UX-R1-01..04. Run after npm run build with CHROMIUM_PATH set if needed.
// Every test uses a fresh offline browser context and the built local page.
import {test, before, after} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {storageKey} from '../code/storage.ts'

const entry=new URL('../dist/index.html',import.meta.url).href
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>{await browser.close()})
async function open(t,width=1280){
  const ctx=await browser.newContext({offline:true,viewport:{width,height:900}})
  t.after(()=>ctx.close())
  const p=await ctx.newPage()
  p.setDefaultTimeout(2500)
  await p.goto(entry)
  await click(p,'App Builder')
  return p
}
const click=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'}).click()
const records=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey)
const trace=p=>p.locator('.trace').innerText()
const example=p=>p.locator('.example').innerText()
const summary=p=>p.locator('.summary strong').allTextContents()

test('UX-R1-01 Denied access never claims a read, even when reopened',async t=>{
  const p=await open(t,375)
  await p.getByLabel('Handover scenario').selectOption('inaccessible')
  await click(p,'Run & save')
  await click(p,'Check decision record')
  for(const reopen of [false,true]){
    if(reopen){
      await p.reload()
      await click(p,'App Builder')
      await click(p,'Runs (2)')
      await click(p,/^Run 2 ·/)
    }
    assert.doesNotMatch(await trace(p),/decision was read|record confirms|approval recovered/i)
    assert.match(await trace(p),/run 1.*access denied[\s\S]*Unresolved[\s\S]*Escalate/i)
  }
})

for(const cutoff of ['16:00','16:10'])test('UX-R1-02 Removed FX-01 stays absent at '+cutoff,async t=>{
  const p=await open(t)
  await click(p,cutoff)
  await p.getByLabel('Price → obligation').selectOption('missing')
  await click(p,'Run & save')
  const early=cutoff==='16:00'
  assert.deepEqual(await summary(p),[early?'Unknown':'$4,500.00','Tue, 10 Mar',early?'Blocked':'Approved'])
  await p.locator('#step-1').click()
  const facts=await p.locator('.fact').allInnerTexts()
  assert.match(facts[0],/FX-01[\s\S]*3\.40[\s\S]*removed from this scenario/i)
  assert.doesNotMatch(facts[0],/Ineligible|Selected at|Superseded/)
  assert.match(facts[1],early?/After the cutoff/:/Selected at 16:10/)
  assert.match(await p.locator('.details').innerText(),/Catalogue claim[\s\S]*Run 1/)
  await click(p,/Return to G7/)
  await p.getByLabel('Price → obligation').selectOption('history')
  await p.locator('#flow-0-fixing').click()
  await click(p,/^Evidence/)
  assert.match(await p.locator('.fact').first().innerText(),early?/Selected at 16:00/:/Superseded/)
  assert.equal((await records(p)).runs.length,1)
})

for(const [choice,reason] of [['unbound',/disconnected/i],['barrel',/per barrel/i],['cycle',/cycle/i]])
test('UX-R1-02 Evidence explains '+choice+' instead of rejecting a publication',async t=>{
  const p=await open(t)
  await p.getByLabel('Price → obligation').selectOption(choice)
  await click(p,'Run & save')
  await p.locator('#step-1').click()
  const first=await p.locator('.fact').first().innerText()
  assert.match(first,reason)
  assert.doesNotMatch(first,/Ineligible|Selected at/)
})

for(const [key,path,expected] of [
  ['fixing','flow-0-fixing',/Unknown[\s\S]*Tue, 10 Mar/],
  ['calendar','flow-1-calendar',/Mon, 9 Mar[\s\S]*\$4,250\.00/]
])test('UX-R1-03 '+key+' comparison survives a consumer, diagram, input, return and copy',async t=>{
  const p=await open(t,key==='calendar'?320:1280)
  await click(p,'Run & save')
  const original=await records(p)
  await p.locator('#'+path).click()
  await click(p,'Revisions')
  await click(p,'Inspect')
  await p.locator('.node.right').click()
  assert.match(await example(p),expected)
  assert.match(await example(p),/application still uses Rev A/)
  await click(p,'Algorithm')
  const source=p.locator('#input-'+key)
  assert.match(await source.innerText(),/Rev B/)
  await source.click()
  await click(p,'Consumers')
  await p.locator('#consumer-amount').click()
  assert.match(await example(p),expected)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  await click(p,/Return to G7/)
  assert.equal(await p.evaluate(()=>document.activeElement.id),path)
  assert.deepEqual(await summary(p),['$4,250.00','Tue, 10 Mar','Approved'])
  await p.locator('#'+path).click()
  await click(p,'Revisions')
  await click(p,'Inspect')
  await p.locator('#enlarge').click()
  await p.locator('dialog .node.right').click()
  await click(p,'Try revision in a copy')
  assert.deepEqual(await summary(p),[key==='calendar'?'$4,250.00':'Unknown',key==='calendar'?'Mon, 9 Mar':'Tue, 10 Mar','Pending'])
  assert.deepEqual(await records(p),original)
})

for(const review of ['lost','inaccessible'])test('UX-R1-04 Stepped '+review+' saves the pair once and reopens it after restart',async t=>{
  const p=await open(t)
  await p.getByLabel('Handover scenario').selectOption(review)
  for(let i=0;i<7;i++)await click(p,'Step')
  assert.equal(await records(p),null)
  await click(p,'Check decision record')
  const saved=await records(p)
  assert.deepEqual(saved.runs.map(r=>[r.id,r.observes]),[[2,1],[1,undefined]])
  const [check,original]=saved.runs
  assert.deepEqual(check.steps.slice(0,-1),original.steps)
  assert.equal(original.steps.at(-1).value,'Response lost')
  assert.equal(check.steps.at(-1).value,review==='lost'?'Recovered':'Unresolved')
  await p.reload()
  await click(p,'App Builder')
  await click(p,'Runs (2)')
  await click(p,/^Run 1 ·/)
  await click(p,'Check decision record')
  assert.deepEqual(await records(p),saved)
  assert.match(await trace(p),/Run 2/)
})

test('UX-R1-04 Older G7.1 checks remain readable without inventing a matching original',async t=>{
  const p=await open(t)
  await p.getByLabel('Handover scenario').selectOption('lost')
  await click(p,'Run & save')
  await click(p,'Check decision record')
  const original=await records(p)
  // The old step route saved just the observation. Recreate that exact shape.
  const {plan,steps}=original.runs[0]
  const legacy={...original,serial:1,runs:[{id:1,plan,steps}]}
  await p.evaluate(([key,data])=>localStorage.setItem(key,JSON.stringify(data)),[storageKey,legacy])
  await p.reload()
  await click(p,'App Builder')
  await click(p,'Runs (1)')
  await click(p,/^Run 1 ·/)
  assert.match(await trace(p),/without an original run ID/)
  assert.deepEqual(await records(p),legacy)
  await click(p,'Reset scenario')
  await click(p,'Run & save')
  assert.deepEqual((await records(p)).runs[1],legacy.runs[0])
})

test('UX-R1-04 A stepped check with a lost save response resolves with one readback and one write',async t=>{
  const p=await open(t)
  await p.getByLabel('Handover scenario').selectOption('lost')
  for(let i=0;i<7;i++)await click(p,'Step')
  await p.evaluate(key=>{
    const {getItem,setItem}=Storage.prototype
    let writes=0, unreadable=false
    Storage.prototype.setItem=function(k,v){
      if(k===key){writes++;unreadable=true}
      return setItem.call(this,k,v)
    }
    Storage.prototype.getItem=function(k){
      if(k===key&&unreadable){unreadable=false;throw Error('Readback interrupted')}
      return getItem.call(this,k)
    }
    window.writeCount=()=>writes
  },storageKey)
  await click(p,'Check decision record')
  assert.match(await p.getByRole('status').innerText(),/run-2 is unknown/)
  assert.equal((await summary(p))[2],'Response lost')
  await click(p,'Read library')
  assert.equal(await p.evaluate(()=>window.writeCount()),1)
  assert.deepEqual((await records(p)).runs.map(r=>[r.id,r.observes]),[[2,1],[1,undefined]])
  assert.equal((await summary(p))[2],'Recovered')
})

// UX-R1b-01. One alternative is open while the other input is compared.
// The price and date oracle uses the published example, independently of evaluate.
const opposite=rev=>rev==='A'?'B':'A'
const values=({fixing,calendar,cutoff})=>[
  cutoff==='16:10'?'$4,500.00':fixing==='A'?'$4,250.00':'Unknown',
  calendar==='A'?'Tue, 10 Mar':'Mon, 9 Mar'
]
for(const target of ['calendar','fixing'])
for(const cutoff of ['16:00','16:10'])
for(const fixing of ['A','B'])
for(const calendar of ['A','B'])
test('UX-R1b-01 Compare '+target+' only · Fixings '+fixing+' · Calendar '+calendar+' · '+cutoff,async t=>{
  const p=await open(t,fixing==='B'&&calendar==='B'?375:1280)
  await click(p,cutoff)
  await p.getByLabel('Price fixings').selectOption(fixing)
  await p.getByLabel('Settlement calendar').selectOption(calendar)
  await click(p,'Run & save')
  const snapshot=await records(p)
  const base=snapshot.runs[0].plan
  const changed={...base,[target]:opposite(base[target])}
  const other=target==='calendar'?'fixing':'calendar'
  const otherName=other==='calendar'?'Settlement calendar':'Price fixings'
  const path=other==='calendar'?'flow-1-calendar':'flow-0-fixing'
  const enter=async()=>{
    await p.locator('#'+path).click()
    await click(p,'Revisions')
    await click(p,'Inspect')
    await p.locator(target==='calendar'?'.node.lower':'.node.upper').click()
  }
  await enter()
  const prior=await example(p)
  assert.ok(prior.includes(otherName+' Rev '+opposite(base[other])))
  await click(p,'Compare')
  const modal=p.getByRole('dialog')
  const columns=modal.locator('.comp.first>div')
  // Check both prices and dates before checking the revision labels.
  for(const [i,plan] of [base,changed].entries()){
    const column=columns.nth(i)
    assert.equal(await column.locator('b').innerText(),'Rev '+plan[target]+' · '+values(plan)[0])
    assert.equal(await column.locator('span').first().innerText(),values(plan)[1])
  }
  const heading=await modal.innerText()
  assert.ok(heading.includes('G7 pins · Fixings '+fixing+' · Calendar '+calendar))
  assert.ok(heading.includes('Both columns exclude the '+otherName+' Rev '+opposite(base[other])+' preview.'))
  assert.equal(await modal.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true)
  await click(p,'Keep current pin')
  assert.equal(await p.evaluate(()=>document.activeElement.id),'compare')
  assert.equal(await example(p),prior)
  await click(p,/Return to G7/)
  assert.equal(await p.evaluate(()=>document.activeElement.id),path)
  assert.deepEqual((await summary(p)).slice(0,2),values(base))
  assert.deepEqual(await records(p),snapshot)
  await enter()
  await click(p,'Compare')
  await click(p,'Try Rev '+changed[target]+' in a copy')
  assert.deepEqual(await summary(p),[...values(changed),'Pending'])
  assert.deepEqual(await records(p),snapshot)
  await click(p,'Run & save')
  const saved=await records(p)
  assert.deepEqual(saved.runs[0].plan,changed)
  assert.deepEqual(saved.runs.slice(1),snapshot.runs)
})
