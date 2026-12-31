// Reviewer probe (stage5b): the unchanged reader (app.jsx, Map.jsx, navigation, runtime)
// bundled in memory with one extra trusted domain, then driven in offline Chromium.
// Nothing is written to disk; the pinned page is not touched.
import {build} from 'esbuild'
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {domains} from '../studies/navigation-calculus-2/domains.mjs'
import {seedlot} from './seedlot.mjs'

domains.push(seedlot)
const dir=fileURLToPath(new URL('../studies/navigation-calculus-2/',import.meta.url))
const {catalogue}=await import('../studies/navigation-calculus-2/catalogue.mjs')
const data=catalogue()
const result=await build({absWorkingDir:dir,tsconfig:resolve(dir,'../../tsconfig.json'),entryPoints:['app.jsx'],platform:'browser',bundle:true,write:false,
  jsx:'automatic',minify:true,target:'es2022',define:{'process.env.NODE_ENV':'"production"'},
  plugins:[{name:'probe',setup(b){
    b.onResolve({filter:/^study:catalogue$/},()=>({path:'catalogue',namespace:'data'}))
    b.onLoad({filter:/.*/,namespace:'data'},()=>({loader:'json',contents:JSON.stringify(data)}))
    b.onResolve({filter:/^\.\/domains\.mjs$/},()=>({path:'domains',namespace:'probe'}))
    b.onLoad({filter:/.*/,namespace:'probe'},()=>({resolveDir:dir,loader:'js',contents:
      "import {harbour} from './harbour.mjs'\nimport {settlement} from './settlement.mjs'\nimport {projectRecovery} from './recovery.mjs'\n"+
      "import {seedlot} from '../../reviewer/seedlot.mjs'\nexport const domains=[harbour,settlement,projectRecovery,seedlot]"}))
  }}]})
const css=await readFile(resolve(dir,'style.css'),'utf8')
const js=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; connect-src 'none'; base-uri 'none'">
<title>Multiverse · Navigation lab</title><style>${css}</style></head><body><div id="app"></div><script>${js}</script></body></html>`

const browser=await chromium.launch()
const out=[]; let failed=0
try{
  for(const [width,height] of [[1440,900],[390,844]]){
    const ctx=await browser.newContext({offline:true,viewport:{width,height}})
    const p=await ctx.newPage()
    p.setDefaultTimeout(4000)
    const issues=[]
    p.on('pageerror',e=>issues.push('pageerror '+e.message))
    p.on('request',r=>{if(!r.url().startsWith('data:')&&!r.url().startsWith('about:'))issues.push('request '+r.url())})
    const step=async(name,fn)=>{try{const note=await fn();out.push('PASS '+width+' '+name+(note?' · '+note:''))}
      catch(e){failed++;out.push('FAIL '+width+' '+name+' · '+String(e.message).split('\n').slice(0,7).join(' | '))}}
    const title=async text=>assert.equal(await p.locator('h1').innerText(),text)
    const norm=async l=>(await l.innerText()).replace(/\s+/g,' ')
    const field=(name,value)=>p.getByRole('combobox',{name}).selectOption(value)
    const click=name=>p.getByRole('button',{name,exact:true}).click()
    const focus=()=>p.evaluate(()=>document.activeElement?.dataset.focus)
    const follow=text=>p.locator('.relation').filter({hasText:text}).first().click()
    const find=async id=>{
      await p.locator('button.search').click()
      await p.getByRole('searchbox').fill(id)
      await p.locator('.results button[data-subject="'+id+'"]').click()
    }
    const panel=p.getByTestId('seedlot'), bar=p.locator('.contextBar')
    await p.setContent(html)
    await step('overview still shows seven worlds',async()=>assert.equal(await p.locator('.site').count(),7))
    await step('find by exact id, trace the original computation',async()=>{
      await find('seed/rate'); await title('Germination rate'); await field('Overlay','Evidence')
      const text=await norm(panel)
      assert.match(text,/Derived · tray log K-17 86\.0%/); assert.match(text,/sprouted 43 ÷ tested 50 = 86\.0% · threshold 80% → Lend/)
      assert.equal(await p.locator('.answer .result').getAttribute('data-kind'),'derived')
      assert.equal(await bar.getAttribute('data-kind'),'derived')
      assert.equal(await p.locator('.site').count(),6)
    })
    await step('branch to a hypothetical: labelled in panel, context bar and ordered list',async()=>{
      await p.getByRole('combobox',{name:'Lot plan'}).focus()   // as a keyboard user would; selectOption alone does not focus
      await field('Lot plan','retest')
      const text=await norm(panel)
      assert.match(text,/Hypothetical · Retest 200 75\.0%/); assert.match(text,/150 ÷ tested 200 = 75\.0% · threshold 80% → Hold/)
      assert.doesNotMatch(text,/Reported|Derived|86\.0/)
      assert.equal(await bar.getAttribute('data-kind'),'simulated'); assert.match(await norm(bar),/Hypothetical · Retest 200/)
      await click('List')
      assert.match(await norm(p.locator('li.chosen .result')),/Hypothetical · Retest 200.*75\.0%/)
      assert.equal(await p.locator('li.chosen .result').getAttribute('data-kind'),'simulated')
      await click('Map')
    })
    await step('follow an input and return by keyboard with focus and trial intact',async()=>{
      await follow('Input 1'); await title('Tray count')
      assert.match(await norm(panel),/Hypothetical · Retest 200 150 of 200 sprouted/)
      await p.keyboard.press('Alt+ArrowLeft'); await title('Germination rate')
      assert.equal(await focus(),'link:seed/rate#0')
      assert.equal(await p.getByLabel('Lot plan').inputValue(),'retest')
    })
    await step('formal rule keeps its own standing under the trial',async()=>{
      await follow('Checked against'); await title('Lending rule')
      assert.equal(await p.locator('.origin').innerText(),'Formal · definition')
      assert.equal(await p.locator('.answer .result').getAttribute('data-kind'),'formal')
      await click('Back'); await title('Germination rate')
    })
    await step('trial is visible from the enclosing surface',async()=>{
      await click('Drill up'); await title('Seed library · lot K-17')
      assert.equal(await p.locator('button.site.selected').getAttribute('data-pick'),'seed')
      assert.match(await norm(p.locator('.answer')),/Hypothetical · Retest 200 Hold/)
      assert.match(await norm(p.locator('button.site.selected .badge')),/Hypothetical · Retest 200.*Hold/)
      await click('Back'); await title('Germination rate')
    })
    await step('Back undoes the branch: original value',async()=>{
      await click('Back'); await title('Germination rate')
      assert.equal(await p.getByLabel('Lot plan').inputValue(),'original')
      assert.match(await norm(panel),/Derived · tray log K-17 86\.0%/)
      assert.equal(await bar.getAttribute('data-kind'),'derived')
    })
    await step('Back undoes the branch: focus returns to the control used',async()=>assert.equal(await focus(),'option:plan'))
    await step('typed seek, blocked decision, guarded refusal and accepted trace',async()=>{
      await find('seed/lend'); await title('Lending decision')
      await field('Log read through day','5')
      assert.match(await norm(panel),/Count not final Decision blocked/)
      assert.equal(await p.locator('.answer .result').getAttribute('data-kind'),'missing')
      await click('Open final count')
      await p.getByText(/Machine refused this connection/).first().waitFor()
      await title('Lending decision')
      await click('Trace the rate'); await title('Germination rate')
      assert.match(await norm(panel),/Derived · tray log K-17 · Count not final 74\.0% provisional/)
      await click('Back'); await title('Lending decision')
      assert.equal(await focus(),'link:seed/lend#0')
    })
    await step('gap and toggle: unknown stays unknown',async()=>{
      await follow('Missing input'); await title('Storage moisture')
      assert.equal(await p.locator('.origin').innerText(),'Unknown · source')
      assert.equal(await p.locator('.answer .result').getAttribute('data-kind'),'missing')
      await field('Overlay','Owner'); assert.match(await norm(p.locator('.answer')),/Owner unknown/)
      await field('Overlay','Evidence')
      await click('Back'); await title('Lending decision'); await field('Log read through day','7')
      await click('Open final count'); await title('Tray count')
      assert.match(await norm(panel),/Reported · tray log K-17 43 of 50 sprouted/)
      assert.equal(await p.locator('.answer .result').getAttribute('data-kind'),'observed')
      await p.getByLabel('Day 7 page present').uncheck()
      assert.match(await norm(panel),/Reported · tray log K-17 · Day 7 page missing Count unknown/)
      assert.equal(await p.locator('.answer .result').getAttribute('data-kind'),'missing')
    })
    await step('cross into an existing world and come back',async()=>{
      await p.getByLabel('Day 7 page present').check()
      await click('Back'); await title('Lending decision')
      await follow('Compare a cutoff rule'); await title('Proposed payable')
      assert.match(await norm(p.getByTestId('settlement')),/4,250\.00/)
      assert.equal(await panel.count(),0)
      await p.keyboard.press('Alt+ArrowLeft'); await title('Lending decision')
      assert.match(await norm(panel),/Derived · tray log K-17 Lend/)
    })
    await step('accessibility, overflow and isolation on the new subject',async()=>{
      const axe=await new AxeBuilder({page:p}).analyze()
      assert.deepEqual(axe.violations.map(v=>v.id+' x'+v.nodes.length),[])
      assert.equal(await p.evaluate(()=>document.body.scrollWidth>innerWidth),false)
      assert.deepEqual(issues,[])
    })
    await ctx.close()
  }
}finally{await browser.close()}
console.log(out.join('\n'))
console.log(failed?failed+' FAILED':'All '+out.length+' browser steps passed')
process.exitCode=failed?1:0
