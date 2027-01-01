import assert from 'node:assert/strict'
import {after,before,test} from 'node:test'
import {chromium} from 'playwright'

const entry=new URL('../dist/index.html',import.meta.url).href
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>{await browser?.close()})
const press=(root,name)=>root.getByRole('button',{name,exact:true}).press('Enter')

for(const [width,colorScheme] of [[1280,'light'],[320,'dark']]){
  test('A temporary trial keeps the design and supplied record intact at '+width+'px',async t=>{
    const context=await browser.newContext({offline:true,serviceWorkers:'block',reducedMotion:'reduce',
      colorScheme,viewport:{width,height:780}})
    const errors=[]
    t.after(async()=>{await context.close();assert.deepEqual(errors,[])})
    const page=await context.newPage()
    page.setDefaultTimeout(5000)
    page.on('pageerror',e=>errors.push(e.message))
    page.on('request',r=>{if(r.method()!=='GET'||r.url().split('#')[0]!==entry)errors.push(r.url())})
    await page.addInitScript(()=>{
      window.writes=[]
      for(const op of ['setItem','removeItem','clear']){
        const method=Storage.prototype[op]
        Storage.prototype[op]=function(...args){window.writes.push(op);return method.apply(this,args)}
      }
    })
    await page.goto(entry+'#projects')
    await press(page,'Start Oil and power')
    const dialog=page.getByRole('dialog',{name:'Simulation record · Shipment 42'})
    const index=dialog.getByRole('textbox',{name:'Index X',exact:true})
    const table=dialog.getByRole('table',{name:'Results'})
    const fit=()=>dialog.evaluate(d=>[d,...d.querySelectorAll('.pv-run, .pv-run-fields, table')]
      .every(el=>el.scrollWidth<=el.clientWidth+1)&&document.documentElement.scrollWidth<=innerWidth+1)
    await press(page,'Scenario')
    await press(dialog,'Try inputs')
    assert.equal(await index.inputValue(),'78')
    assert.match(await table.innerText(),/\$15,897\.00/)
    assert.ok(await fit())
    if(width>=1000)assert.ok(await dialog.locator('.pv-run-fields').evaluate(e=>e.scrollHeight<=e.clientHeight+1))
    await index.fill('79')
    assert.doesNotMatch(await table.innerText(),/16,097/)
    await index.press('Enter')
    assert.match(await table.innerText(),/\$15,897\.00[\s\S]*\$16,097\.00/)
    await dialog.locator('.pv-run summary').press('Enter')
    const steps=dialog.getByRole('table',{name:'Calculation steps'})
    assert.match(await steps.innerText(),/\$80,000\.00[\s\S]*\$81,000\.00/)
    await index.fill('')
    assert.doesNotMatch(await table.innerText(),/16,097/)
    assert.doesNotMatch(await steps.innerText(),/81,000/)
    await press(dialog,'Recalculate')
    assert.match(await table.innerText(),/Blocked/)
    assert.match(await table.innerText(),/200 bbl/)
    await index.fill('bad')
    await press(dialog,'Recalculate')
    assert.equal(await index.getAttribute('aria-invalid'),'true')
    assert.ok(await fit())
    await press(dialog,'Reset inputs')
    assert.equal(await index.inputValue(),'78')
    assert.doesNotMatch(await table.innerText(),/Blocked/)
    await index.fill('79')
    await press(dialog,'View record')
    assert.ok(await dialog.getByRole('heading',{name:'Transfer complete'}).isVisible())
    await press(dialog,'Try inputs')
    assert.equal(await index.inputValue(),'78')
    await index.fill('79')
    await index.press('Escape')
    assert.ok(await page.getByRole('button',{name:'Scenario',exact:true}).evaluate(e=>e===document.activeElement))
    await press(page,'Scenario')
    await press(dialog,'Try inputs')
    assert.equal(await index.inputValue(),'78')
    await press(dialog,'Close')
    assert.match(await page.getByRole('region',{name:'Inspector'}).innerText(),/Application structure/)
    assert.deepEqual(await page.evaluate(()=>window.writes),[])
  })
}

for(const [view,width] of [['projects',1280],['review',375]]){
  test('The living application exposes intent and effect under changed priorities in '+view,async t=>{
    const context=await browser.newContext({offline:true,serviceWorkers:'block',reducedMotion:'reduce',viewport:{width,height:820}})
    const page=await context.newPage()
    const errors=[]
    t.after(async()=>{await context.close();assert.deepEqual(errors,[])})
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(5000)
    await page.goto(entry+'#'+view)
    if(view==='projects')await press(page,'Start The living application')
    else{
      await page.getByLabel('Example reviews').selectOption({label:'The living application'})
      await page.getByRole('heading',{name:'The living application',exact:true}).first().waitFor()
    }
    await press(page,'Scenario')
    const dialog=page.getByRole('dialog',{name:'Simulation record · Ember’s first three ticks'})
    await press(dialog,'Try inputs')
    const results=dialog.getByRole('table',{name:'Results'})
    const priority=dialog.getByRole('textbox',{name:'Values · Work priority'})
    assert.equal(await priority.inputValue(),'1')
    await priority.fill('3')
    await press(dialog,'Recalculate')
    const row=results.getByRole('row').nth(1)
    assert.deepEqual(await row.getByRole('cell').allTextContents(),['Restore reserve','Fulfil obligation'])
    assert.match(await results.innerText(),/Take supply[\s\S]*Serve one obligation/)
    assert.ok(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1))
    await press(dialog,'Reset inputs')
    const supply=dialog.getByRole('textbox',{name:'Environment · Supply'})
    await supply.fill('0')
    await press(dialog,'Recalculate')
    assert.match(await results.innerText(),/Wait for supply/)
    await supply.fill('')
    await press(dialog,'Recalculate')
    assert.match(await results.innerText(),/Blocked/)
    await press(dialog,'Close')
    assert.equal(await page.evaluate(()=>localStorage.length),0)
  })
}
