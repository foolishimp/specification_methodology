import {test,before,after} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {storageKey} from '../code/storage.ts'

const url=new URL('../dist/index.html',import.meta.url).href
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>{await browser?.close()})
async function open(t,width,colorScheme){
  const p=await browser.newPage({viewport:{width,height:980},offline:true,serviceWorkers:'block',reducedMotion:'reduce',colorScheme})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])})
  p.setDefaultTimeout(3000)
  await p.goto(url)
  return p
}
const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const comparison=p=>p.getByRole('region',{name:'Scenario comparison'})
const runs=p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)).runs,storageKey)
async function press(p,name,reverse=false){
  const target=button(p,name)
  await target.waitFor()
  for(let i=0;i<100;i++){
    if(await target.evaluate(el=>el===document.activeElement)){
      await p.keyboard.press('Enter')
      return
    }
    await p.keyboard.press(reverse?'Shift+Tab':'Tab')
  }
  assert.fail('Tab did not reach '+name)
}

test('Keyboard fork preserves A, shows the signed difference and recovers the named B after reload',async t=>{
  const p=await open(t,1440,'dark')
  await press(p,'App Builder')
  await press(p,'Run & save')
  const [original]=await runs(p)
  await press(p,'Fork scenario')
  assert.ok(await p.locator('#hypothesis').evaluate(el=>el===document.activeElement))
  await p.keyboard.type('What if we include the corrected fixing?')
  await press(p,'16:10')
  const panel=comparison(p)
  assert.match(await panel.innerText(),/\$4,250\.00[\s\S]*\$4,500\.00[\s\S]*\+\$250\.00[\s\S]*Same date[\s\S]*16:00 UTC → 16:10 UTC/)
  assert.deepEqual(await runs(p),[original])
  assert.ok(await button(p,'Review build').isDisabled())
  await press(p,'Run & save',true)
  assert.deepEqual((await runs(p))[1],original)
  await p.reload()
  await press(p,'App Builder')
  await press(p,'Runs (2)')
  await press(p,/^Run 2 ·.*corrected fixing/)
  assert.match(await panel.innerText(),/What if we include the corrected fixing\?[\s\S]*A · Run 1[\s\S]*B · Run 2[\s\S]*\+\$250\.00/)
  assert.ok(await button(p,'Review build').isDisabled())
  await press(p,'Reopen A')
  assert.equal(await panel.count(),0)
  assert.equal(await p.locator('.summary strong').first().innerText(),'$4,250.00')
  assert.deepEqual((await runs(p))[1],original)
})

test('A narrow comparison distinguishes missing values from zero and resets to a later cutoff',async t=>{
  const p=await open(t,360,'light')
  const click=name=>button(p,name).click()
  await click('App Builder')
  await click('16:10')
  await click('Run & save')
  await click('Fork scenario')
  await click('16:00')
  const panel=comparison(p)
  assert.match(await panel.innerText(),/-\$250\.00/)
  await p.getByRole('combobox',{name:'Price fixings'}).selectOption('B')
  await p.getByLabel('Remove Monday coverage').check()
  const text=await panel.innerText()
  assert.match(text,/Change · B − A[\s\S]*Unknown[\s\S]*Date unknown/)
  assert.doesNotMatch(text,/\$0\.00|NaN/)
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await click('Reset B to A')
  assert.match(await panel.innerText(),/\$4,500\.00[\s\S]*\$4,500\.00[\s\S]*Inputs match/)
  assert.ok(await button(p,'Review build').isDisabled())
  assert.equal((await runs(p)).length,1)
})
