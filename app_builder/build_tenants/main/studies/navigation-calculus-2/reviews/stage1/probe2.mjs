// Reviewer probe 2: actual offline page. Standing shown at the answer, and exact place through
// map/list, inspect, save/reopen (same profile and a fresh profile via file) and return.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { pathToFileURL, fileURLToPath } from 'node:url'
const file=fileURLToPath(new URL('../dist/multiverse-lab/navigation-calculus-2/index.html',import.meta.url))
console.log('page sha256',createHash('sha256').update(await readFile(file)).digest('hex'))
const url=pathToFileURL(file).href
const browser=await chromium.launch()
const diffs=[]
try{
  const mk=async()=>{
    const ctx=await browser.newContext({offline:true,viewport:{width:1440,height:900}})
    const p=await ctx.newPage(); p.setDefaultTimeout(4000)
    p.on('pageerror',e=>diffs.push('pageerror '+e.message))
    await p.goto(url)
    return p
  }
  const tools=p=>({
    btn:name=>p.getByRole('button',{name,exact:true}),
    field:(name,value)=>p.getByRole('combobox',{name}).selectOption(value),
    rel:text=>p.locator('.relation').filter({hasText:text}).first().click(),
    find:async id=>{await p.locator('button.search').click();await p.getByRole('searchbox').fill(id)
      await p.locator('.results button').filter({has:p.locator('small').filter({hasText:id+' ·'})}).first().click()},
    sig:()=>p.evaluate(()=>{
      const q=s=>document.querySelector(s)
      return {h1:q('h1').innerText,kicker:q('.kicker .eyebrow').innerText,origin:q('.origin').innerText,
        bar:q('.contextBar')?.innerText??null,barKind:q('.contextBar')?.dataset.kind??null,
        ans:q('.answer')?.innerText??null,ansKind:q('.answer .result')?.dataset.kind??null,
        view:[...document.querySelectorAll('.views button')].find(b=>b.getAttribute('aria-pressed')==='true')?.innerText,
        overlay:q('select[aria-label=Overlay]').value,zoom:q('button[aria-label="Fit map"]')?.innerText??null,
        pick:q('button.site.selected')?.dataset.pick??q('li.chosen button')?.dataset.focus??null,
        trail:q('.trail').innerText,meter:q('[data-testid=meter]')?.innerText??null,
        refl:q('.reflection')?.innerText??null,arrived:q('.source').innerText,
        rows:[...document.querySelectorAll('.list li .result, .site .badge.tagged')].map(e=>e.innerText).join(' | '),
        keptLit:q('[data-focus=keep]').className}
    }),
    focus:()=>p.evaluate(()=>document.activeElement?.dataset?.focus??null)
  })
  const same=(label,a,b)=>{try{assert.deepEqual(a,b);console.log('same  ',label)}catch(e){diffs.push(label);console.log('DIFFER',label,'\n',e.message.split('\n').slice(0,14).join('\n'))}}

  // ---- 1. What the user reads at the answer on the Original branch
  let p=await mk(), t=tools(p)
  await t.find('terminal'); await t.field('Overlay','Evidence')
  let s=await t.sig()
  console.log('1 terminal original:',JSON.stringify({kicker:s.kicker,origin:s.origin,ans:s.ans,ansKind:s.ansKind,bar:s.bar,barKind:s.barKind}))
  console.log('1 meter:',JSON.stringify(s.meter))
  await t.find('m2'); s=await t.sig()
  console.log('1 m2 (ineligible namesake) Evidence:',JSON.stringify({h1:s.h1,ans:s.ans,origin:s.origin}))
  await t.find('run0'); s=await t.sig()
  console.log('1 run0 (retained run) Evidence:',JSON.stringify({h1:s.h1,kicker:s.kicker,ans:s.ans,origin:s.origin}))
  await t.find('r7'); await t.field('Standpoint','Receiver'); s=await t.sig()
  console.log('1 r7 original 12:05 Evidence:',JSON.stringify({ans:s.ans,ansKind:s.ansKind}))
  await t.btn('Return to overview').click()
  const hb=p.locator('.sky').getByRole('button',{name:'Harbour Works',exact:true})
  console.log('1 overview map badge:',JSON.stringify(await hb.locator('.badge').innerText()),'aria:',await hb.getAttribute('aria-description'))
  for(let i=0;i<5;i++)await t.btn('Zoom out').click().catch(()=>{})
  console.log('1 zoomed out',await t.btn('Fit map').innerText(),'badge visible:',await hb.locator('.badge').isVisible(),'bar:',JSON.stringify((await t.sig()).bar))
  await t.btn('Places and dataset').click()
  console.log('1 dataset note:',JSON.stringify(await p.locator('dialog p').nth(1).innerText()))
  await p.context().close()

  // ---- 2. One investigation, recorded before every travelling step
  p=await mk(); t=tools(p)
  const trail=[], mark=async(label,focusExpected)=>trail.push({label,sig:await t.sig(),focusExpected})
  await t.field('Overlay','Evidence'); await mark('home')
  await t.find('terminal')
  await t.field('Knowledge time','420'); await t.field('Standpoint','Reviewer'); await mark('terminal','link:terminal#')
  await t.rel('Power cost')
  await t.field('Overlay','Cost'); await mark('cost','link:cost#')
  await t.rel('Reading input')
  await mark('port original','case:fast')
  await t.btn('Faster').click()
  await p.getByLabel('Complete receiver inbox').uncheck(); await mark('port faster incomplete','link:port#')
  await t.rel('Reading R7')
  await t.btn('List').click(); await t.field('Overlay','Risk'); await mark('r7 list risk','link:r7#')
  await t.rel('Regional energy')
  await p.locator('[data-focus="site:audit-copy"]').click()
  await t.btn('Keep subject').click()
  await mark('regional audit-copy kept','case:queue')
  const keptSig=trail.at(-1).sig
  await t.btn('Queued').click()
  await t.field('Knowledge time','301'); await mark('regional queued 12:05:01','inspect')
  await p.locator('button[data-focus=inspect]').click()
  await mark('mirror 1','inspect')
  await p.locator('button[data-focus=inspect]').click()
  const current=await t.sig()
  console.log('2 current reflection (first 420 chars):',JSON.stringify(current.refl.slice(0,420)))
  await t.btn('Save place').click()
  await t.btn('Places and dataset').click()
  const [dl]=await Promise.all([p.waitForEvent('download'),t.btn('Export private place').click()])
  const bytes=await readFile(await dl.path())
  await p.reload()
  same('reload alone starts at home, nothing replayed',(await t.sig()).h1,'All worlds')
  await t.btn('Places and dataset').click(); await t.btn('Resume saved place').click()
  same('resume == place at save',await t.sig(),current)
  for(const step of trail.toReversed()){
    await t.btn('Back').click()
    same('back → '+step.label,await t.sig(),step.sig)
    const f=await t.focus()
    if(step.focusExpected&&!(f||'').startsWith(step.focusExpected)){diffs.push('focus '+step.label);console.log('FOCUS ',step.label,'got',f,'expected',step.focusExpected)}
  }
  console.log('2 back disabled at origin:',await t.btn('Back').isDisabled())
  await p.context().close()

  // ---- 3. Fresh profile, file only
  p=await mk(); t=tools(p)
  await t.btn('Places and dataset').click()
  await p.locator('input[type=file]').setInputFiles({name:'place.json',mimeType:'application/json',buffer:bytes})
  await p.locator('dialog').waitFor({state:'detached'})
  same('fresh profile file open == place at save',await t.sig(),current)
  await t.btn('Kept subjects').click()
  console.log('3 kept row:',JSON.stringify(await p.locator('.results button').first().innerText()))
  await p.locator('.results button').first().click()
  same('kept visit == visit at Keep',await t.sig(),keptSig)
  await t.btn('Back').click()
  same('back from kept == caller',await t.sig(),current)
  // altered file: same place, branch silently changed to a valid other value
  const raw=JSON.parse(bytes.toString()); raw.visit.mirror.scenario='original'
  await t.btn('Places and dataset').click()
  await p.locator('input[type=file]').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(raw))})
  await p.getByText(/Could not open place/).first().waitFor()
  console.log('3 inconsistent snapshot refused:',JSON.stringify(await p.getByText(/Could not open place/).first().innerText()))
  same('place unchanged after refusal',(await t.sig()).h1,current.h1)
  await p.context().close()
  console.log(diffs.length?'DIFFERENCES '+JSON.stringify(diffs):'No differences')
}finally{await browser.close()}
