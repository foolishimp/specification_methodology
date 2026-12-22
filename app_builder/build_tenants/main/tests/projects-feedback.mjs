// T-004. Offline and disposable, with a controlled clipboard in every case.
import assert from 'node:assert/strict'
import {after,before,test} from 'node:test'
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'

const entry=new URL('../dist/index.html',import.meta.url).href
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>{await browser?.close()})
const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const open=async p=>{
  await button(p,'Feedback').press('Enter')
  const d=p.getByRole('dialog',{name:'Feedback',exact:true})
  await d.waitFor()
  assert.ok(await field(d).evaluate(el=>el===document.activeElement))
  return d
}
const field=d=>d.getByRole('textbox',{name:'Your note',exact:true})
const preview=d=>d.getByRole('textbox',{name:'Feedback preview'})
const inactive=async p=>{
  await p.keyboard.press('Escape')
  await p.getByRole('dialog').waitFor({state:'hidden'})
  assert.ok(await button(p,'Feedback').evaluate(el=>el===document.activeElement))
}

async function session(t,width,colorScheme,clipboard){
  const context=await browser.newContext({offline:true,viewport:{width,height:780},colorScheme,serviceWorkers:'block'})
  const page=await context.newPage()
  page.setDefaultTimeout(4500)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(r.url().split('#')[0]!==entry)errors.push(r.url())})
  t.after(async()=>{await context.close();assert.deepEqual(errors,[])})
  await page.addInitScript(mode=>{
    window.copies=[]
    window.writes=[]
    for(const method of ['setItem','removeItem','clear']){
      const original=Storage.prototype[method]
      Storage.prototype[method]=function(...args){window.writes.push(args[0]);return original.apply(this,args)}
    }
    Object.defineProperty(navigator,'clipboard',{value:mode==='absent'?undefined:{
      writeText:async text=>{window.copies.push(text);if(mode==='deny')throw Error('Denied')}
    }})
  },clipboard)
  await page.goto(entry+'#projects')
  await button(page,'Feedback').waitFor()
  return page
}

test('Feedback travels with its original context from shelf to item and back until cleared',async t=>{
  const p=await session(t,1320,'light','ok')
  const build=await p.locator('meta[name="multiverse-build"]').getAttribute('content')
  assert.match(build,/^[0-9a-f]{12}$/)
  const d=await open(p)
  assert.equal(await button(d,'Copy feedback').isDisabled(),true)
  await field(d).fill('I like the shelf')
  const original=await preview(d).inputValue()
  assert.ok(original.includes('Projects shelf')&&original.includes('Build '+build))
  await inactive(p)
  await p.getByLabel('Project name',{exact:true}).fill('Private project title')
  await button(p,'Create project').press('Enter')
  await button(p,'Select all').press('Enter')
  await button(p,/^Add \d+ models/).press('Enter')
  await button(p,'List').press('Enter')
  const search=p.getByRole('searchbox',{name:'Search project'})
  await search.fill('Authority to start')
  await search.press('Enter')
  await p.getByRole('region',{name:'Inspector'}).getByText('Authority to start',{exact:true}).first().waitFor()
  await open(p)
  assert.equal(await preview(d).inputValue(),original)
  await d.getByText(/earlier view/).waitFor()
  await button(d,'Clear draft').press('Enter')
  await field(d).fill('I found the item.')
  await p.keyboard.press('Control+s')
  await p.keyboard.press('Control+k')
  assert.ok(await field(d).evaluate(el=>el===document.activeElement))
  const body=await preview(d).inputValue()
  for(const word of ['List','stdo-method','revision "1"','work-authority','Build '+build,'I found the item.'])assert.ok(body.includes(word),word)
  assert.doesNotMatch(body,/Private|Authority to start|Before work|I like the shelf/)
  assert.deepEqual(await p.evaluate(()=>[window.copies,window.writes]),[[],[]])
  await button(d,'Copy feedback').press('Enter')
  await d.getByText(/Copied/).waitFor()
  assert.deepEqual(await p.evaluate(()=>window.copies),[body])
  await inactive(p)
  await button(p,'Projects').press('Enter')
  await button(p,/Discard/).press('Enter')
  await open(p)
  assert.equal(await preview(d).inputValue(),body)
  assert.deepEqual(await p.evaluate(()=>[window.copies,window.writes]),[[body],[]])
  await button(d,'Clear draft').press('Enter')
  await inactive(p)
  await open(p)
  assert.equal(await field(d).inputValue(),'')
})

for(const [width,theme,mode] of [[320,'dark','deny'],[390,'light','absent']]){
  test('Keyboard and manual copy at '+width+'px · '+mode,async t=>{
    const p=await session(t,width,theme,mode)
    const d=await open(p)
    await field(d).fill('The notes helped me find a decision.')
    const text=await preview(d).inputValue()
    await button(d,'Copy feedback').press('Enter')
    await d.getByText(/Copy manually/).waitFor()
    assert.ok(await preview(d).evaluate(el=>el===document.activeElement&&el.selectionStart===0&&el.selectionEnd===el.value.length))
    assert.deepEqual(await p.evaluate(()=>window.copies),mode==='deny'?[text]:[])
    assert.deepEqual(await p.evaluate(()=>window.writes),[])
    assert.ok(await d.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1))
    const result=await new AxeBuilder({page:p}).include('dialog.pv-feedback-dialog').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
    assert.deepEqual(result.violations.map(v=>v.id),[])
    await inactive(p)
    await open(p)
    assert.equal(await preview(d).inputValue(),text)
    await button(d,'Select text').press('Enter')
    assert.ok(await preview(d).evaluate(el=>el.selectionEnd===el.value.length))
    await button(d,'Close').press('Enter')
    await d.waitFor({state:'hidden'})
    assert.ok(await button(p,'Feedback').evaluate(el=>el===document.activeElement))
  })
}
