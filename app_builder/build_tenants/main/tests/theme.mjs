// Exercise the offline build in a fresh browser profile. No test target or host preferences.
import {test,before,after} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import {storageKey} from '../code/storage.ts'

const pageUrl=new URL('../dist/index.html',import.meta.url).href
const button=(p,name)=>p.getByRole('button',{name,exact:true})
const toggle=p=>button(p,'Dark mode')
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>{await browser?.close()})
async function open(t,colorScheme='light',init){
  const ctx=await browser.newContext({colorScheme,offline:true,reducedMotion:'reduce',serviceWorkers:'block'})
  const p=await ctx.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  t.after(async()=>{await ctx.close();assert.deepEqual(errors,[])})
  p.setDefaultTimeout(3500)
  if(init)await p.addInitScript(init)
  await p.goto(pageUrl)
  await toggle(p).waitFor()
  return p
}
async function mode(p,expected){
  await p.waitForFunction(value=>document.documentElement.dataset.theme===value,expected)
  assert.equal(await toggle(p).getAttribute('aria-pressed'),String(expected==='dark'))
  assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),expected)
}

test('System until explicit selection, keyboard toggle and reload leave the saved G7 run intact',async t=>{
  const p=await open(t,'dark')
  await mode(p,'dark')
  await p.emulateMedia({colorScheme:'light'})
  await mode(p,'light')
  await button(p,'App Builder').click()
  await button(p,'Run & save').click()
  const record=()=>p.evaluate(k=>localStorage.getItem(k),storageKey)
  const first=await record()
  assert.ok(first)
  await button(p,'3D stack').focus()
  await p.keyboard.press('Tab')
  assert.ok(await toggle(p).evaluate(el=>el===document.activeElement))
  await p.keyboard.press('Space')
  await mode(p,'dark')
  await p.reload()
  await mode(p,'dark')
  assert.equal(await record(),first)
  await toggle(p).click()
  await p.emulateMedia({colorScheme:'dark'})
  await p.reload()
  await mode(p,'light')
  assert.equal(await record(),first)
})

test('Denied storage retains the session choice across navigation',async t=>{
  const p=await open(t,'light',()=>{
    Object.defineProperty(window,'localStorage',{get(){throw new Error('storage denied')}})
  })
  await toggle(p).click()
  await mode(p,'dark')
  assert.match(await toggle(p).getAttribute('title'),/tab only/)
  await button(p,'App Builder').click()
  await mode(p,'dark')
  await button(p,'Preview information').click()
  await p.keyboard.press('Escape')
  await toggle(p).click()
  await mode(p,'light')
})

test('Theme and stack entry stay reachable across breakpoints',async t=>{
  const p=await open(t,'dark')
  for(const width of [320,360,390,460,461,560,561,780,781,930,931,1024,1440]){
    await p.setViewportSize({width,height:820})
    for(const target of [toggle(p),button(p,'3D stack'),button(p,'Preview information')]){
      const box=await target.boundingBox()
      assert.ok(box&&box.x>=0&&box.width>=24&&box.height>=24&&box.x+box.width<=width,'Viewport '+width)
      await target.click({trial:true})
    }
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Overflow at '+width)
  }
})

test('Dark palette contrast sample includes both workspaces and dialogs',async t=>{
  const p=await open(t,'dark')
  const check=async name=>{
    await p.evaluate(()=>document.fonts.ready)
    const result=await new AxeBuilder({page:p}).withRules(['color-contrast']).analyze()
    const count=rows=>rows.reduce((n,row)=>n+row.nodes.length,0)
    t.diagnostic(name+' · contrast passes '+count(result.passes)+', inconclusive '+count(result.incomplete))
    assert.deepEqual(result.violations.flatMap(v=>v.nodes.map(n=>[n.target,n.failureSummary])),[],name)
    assert.ok(count(result.passes)>0)
  }
  await check('World Builder')
  await button(p,'Preview information').click()
  await check('Information')
  await p.keyboard.press('Escape')
  await button(p,'App Builder').click()
  await button(p,'Run & save').click()
  await check('Saved run')
  await button(p,'Review build').click()
  await check('Build review')
})
