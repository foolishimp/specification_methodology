import {after,before,test} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import {storageKey} from '../code/storage.ts'

const entry=new URL('../dist/index.html',import.meta.url).href
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>{await browser?.close()})

async function open(t,{direct=true,width=1280,colorScheme='light'}={}){
  const context=await browser.newContext({viewport:{width,height:880},colorScheme,hasTouch:width<500,
    offline:true,serviceWorkers:'block',reducedMotion:'reduce'})
  const p=await context.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(r.url().split('#')[0]!==entry)errors.push(r.url())})
  t.after(async()=>{await context.close();assert.deepEqual(errors,[])})
  p.setDefaultTimeout(4000)
  if(direct)await p.addInitScript(key=>{
    window.libraryAccess=[]
    for(const op of ['getItem','setItem','removeItem']){
      const original=Storage.prototype[op]
      Storage.prototype[op]=function(...args){
        if(args[0]===key)window.libraryAccess.push(op)
        return original.apply(this,args)
      }
    }
  },storageKey)
  await p.goto(entry+(direct?'#explore':''))
  await p.locator('#heading').waitFor()
  return p
}
const button=(p,name)=>p.getByRole('button',{name,exact:true})
const focus=async(p,id)=>assert.equal(await p.evaluate(()=>document.activeElement.id),id)
const saved=p=>p.evaluate(key=>localStorage.getItem(key),storageKey)
const fit=async p=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),
  'No horizontal page overflow at '+p.viewportSize().width)
const original=/\$4,250\.00/,corrected=/\$4,500\.00/,tuesday=/Tue, 10 Mar/,monday=/Mon, 9 Mar/
async function totals(p,amount,date){
  const text=await p.locator('#explore-totals').innerText()
  assert.match(text,amount)
  assert.match(text,date)
}
async function selected(p,id){
  await focus(p,'explore-detail')
  assert.ok(await p.locator('#pin-'+id).isVisible(),'Inspector for '+id)
}

test('#explore starts at the seven-place overview and finds one place by name or record ID',async t=>{
  const p=await open(t)
  await focus(p,'heading')
  await totals(p,original,tuesday)
  assert.equal(await p.locator('#explore-detail').innerText(),'G7 overview')
  assert.deepEqual(await p.locator('[id^="place-"]').evaluateAll(els=>els.map(e=>e.id.slice(6)).sort()),
    ['amount','buyer','calendar','delivery','fixing','hub','review'])
  const search=p.getByLabel('Search places',{exact:true})
  for(const [query,id] of [['Henry Hub','hub'],['FX-02','fixing'],['Buyer B','buyer'],['G7-PAY','amount'],['G7','delivery']]){
    await p.keyboard.press('Control+k')
    await focus(p,'explore-search')
    await p.keyboard.type(query)
    assert.equal(await p.locator('[id^="search-"]').count(),1)
    assert.ok(await p.locator('#search-'+id).isVisible())
    await p.keyboard.press('Enter')
    await selected(p,id)
    assert.equal(await search.inputValue(),'')
  }
  await search.fill('Missing place')
  assert.equal(await p.locator('[id^="search-"]').count(),0)
  await p.keyboard.press('Escape')
  assert.equal(await search.inputValue(),'')
  await p.locator('#explore-home').press('Enter')
  await focus(p,'heading')
  assert.deepEqual(await p.evaluate(()=>window.libraryAccess),[])
})

test('Following relationships changes history independently of pinned places',async t=>{
  const p=await open(t,{colorScheme:'dark'})
  const enter=id=>p.locator('#'+id).press('Enter')
  for(let i=0;i<20&&await p.evaluate(()=>document.activeElement.id!=='place-buyer');i++)
    await p.keyboard.press('Tab')
  await focus(p,'place-buyer')
  await p.keyboard.press('Enter')
  await selected(p,'buyer')
  await enter('pin-buyer')
  assert.match(await p.locator('#related-amount').innerText(),/owes/i)
  assert.match(await p.locator('#related-delivery').innerText(),/receives/i)
  await enter('related-delivery')
  await selected(p,'delivery')
  assert.match(await p.locator('#related-hub').innerText(),/delivered at/i)
  await enter('related-hub')
  await selected(p,'hub')
  assert.match(await p.locator('#related-fixing').innerText(),/has fixing/i)
  await enter('explore-back')
  await selected(p,'delivery')
  await enter('pin-delivery')
  await enter('explore-forward')
  await selected(p,'hub')
  await enter('context-buyer')
  await selected(p,'buyer')
  await enter('explore-back')
  await selected(p,'hub')
  await enter('unpin-buyer')
  await selected(p,'hub')
  assert.equal(await p.locator('#context-buyer').count(),0)
  await enter('context-delivery')
  await selected(p,'delivery')
  assert.ok(await p.locator('#explore-forward').isDisabled())
})

test('Fixing evidence explains the cutoff, while the calendar independently sets the date in both views',async t=>{
  const p=await open(t)
  const click=id=>p.locator('#'+id).click()
  await click('place-fixing')
  const evidence=p.locator('#explore-evidence')
  const algorithm=p.locator('#explore-algorithm')
  assert.match(await p.getByRole('region',{name:'Place details'}).innerText(),/Market data · WM-02 · Rev A/i)
  await evidence.locator('summary').click()
  for(const fact of ['FX-01','15:55','Selected at 16:00','FX-02','16:05','After the cutoff'])
    assert.ok((await evidence.innerText()).includes(fact),fact)
  await algorithm.locator('summary').click()
  assert.match(await algorithm.innerText(),/Exclude later publications/)
  await click('explore-cutoff-1')
  await totals(p,corrected,tuesday)
  assert.match(await evidence.innerText(),/Selected at 16:10/)
  await click('related-amount')
  await selected(p,'amount')
  await click('pin-amount')
  await click('explore-calendar')
  assert.ok(await p.locator('#pin-amount').isVisible())
  const payment=p.getByRole('region',{name:'Settlement calendar'}).locator('#place-amount')
  const dueRow=payment.locator('..')
  assert.equal(await payment.getAttribute('aria-current'),'location')
  assert.match(await dueRow.innerText(),/Tue\s+10/i)
  assert.match(await p.locator('#place-fixing').innerText(),/16:05 · FX-02/)
  await totals(p,corrected,tuesday)
  await click('calendar-B')
  await totals(p,corrected,monday)
  assert.match(await dueRow.innerText(),/Mon\s+09/i)
  assert.match(await payment.innerText(),corrected)
  const unknown=p.getByRole('checkbox',{name:'Monday coverage unknown'})
  await unknown.check()
  await totals(p,corrected,/unknown/i)
  assert.match(await dueRow.innerText(),/Unknown date/i)
  assert.doesNotMatch(await p.locator('#explore-totals').innerText(),/Mon, 9 Mar|Tue, 10 Mar/)
  await click('explore-graph')
  await totals(p,corrected,/unknown/i)
  assert.match(await p.locator('#place-review').innerText(),/blocked/i)
  assert.match(await p.locator('#place-amount').innerText(),corrected)
  assert.ok(await p.locator('#context-amount').isVisible())
  await unknown.uncheck()
  await totals(p,corrected,monday)
  await click('explore-cutoff-0')
  await totals(p,original,monday)
  await click('calendar-A')
  await totals(p,original,tuesday)
  assert.deepEqual(await p.evaluate(()=>window.libraryAccess),[])
})

test('Explore starts from G7 and Escape restores the launcher, prior scenario and saved run',async t=>{
  const p=await open(t,{direct:false})
  await button(p,'App Builder').click()
  await button(p,'16:10').click()
  await p.getByRole('combobox',{name:'Settlement calendar'}).selectOption('B')
  await button(p,'Run & save').click()
  const run=await saved(p)
  assert.ok(run)
  const summary=await p.locator('.summary').innerText()
  assert.match(summary,corrected)
  assert.match(summary,monday)
  await button(p,'Explore world model').press('Enter')
  await focus(p,'heading')
  await totals(p,original,tuesday)
  await p.locator('#place-calendar').press('Enter')
  await p.locator('#monday-unknown').press('Space')
  await totals(p,original,/unknown/i)
  await p.keyboard.press('Escape')
  await focus(p,'explore-open')
  assert.equal(await p.locator('.summary').innerText(),summary)
  assert.equal(await saved(p),run)
})

for(const [width,colorScheme] of [[1280,'light'],[390,'dark'],[320,'light']]){
  test('Map and calendar fit and expose accessible controls at '+width+'px in '+colorScheme,async t=>{
    const p=await open(t,{width,colorScheme})
    const activate=id=>p.locator('#'+id)[width<500?'tap':'click']()
    assert.equal(await p.locator('html').getAttribute('data-theme'),colorScheme)
    await fit(p)
    await activate('place-delivery')
    await activate('pin-delivery')
    for(const view of ['map','calendar']){
      if(view==='calendar')await activate('explore-calendar')
      await p.evaluate(()=>document.fonts.ready)
      await fit(p)
      assert.ok(await p.locator('#context-delivery').isVisible())
      assert.ok(await p.locator('#pin-delivery').isVisible())
      const {violations,incomplete,passes}=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
      t.diagnostic([view,'passes',passes.length,'inconclusive',incomplete.length,...incomplete.map(r=>r.id+' '+r.nodes.length)].join(' '))
      assert.deepEqual(violations.map(r=>[r.id,r.nodes.map(n=>[n.target,n.failureSummary])]),[])
    }
    await activate('explore-exit')
    await focus(p,'explore-open')
    await fit(p)
  })
}
