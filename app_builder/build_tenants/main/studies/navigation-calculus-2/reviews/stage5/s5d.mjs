// Stage 5 probe D. The UNMODIFIED reader sources (app.jsx, Map.jsx, navigation.mjs,
// runtime.mjs, style.css) bundled in memory with the reviewer's clinic machine.
// VARIED, in memory only: (1) the import of ./domains.mjs from runtime.mjs resolves
// to a virtual module exporting the three delivered machines plus `coldchain`;
// (2) the dataset is catalogue() with the same module appended (as in s5a.mjs).
// Nothing is written to disk. The page is served to Chromium by request
// interception at a non-existent local name; every other request is aborted.
// This is NOT the supplied offline page. Its result is separate from s5c.mjs.
// Revision note: the first run had five failing steps, all traced to the probe.
// (a) It compared an expanded "Prior visit" disclosure with the collapsed one after
// reload; open/closed is not part of a saved place. It now expands before comparing.
// (b) The next step depended on (a) having returned. It now finds the decision itself.
// (c) At 390 px the probe clicked the added world on the map, but the position the
// reviewer chose for it lies outside the phone frame. The probe now measures that
// and selects the world from the ordered list instead.
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve,join} from 'node:path'
import {domains} from '../studies/navigation-calculus-2/domains.mjs'
import {coldchain,SRC} from './s5case.mjs'

domains.push(coldchain)
const {catalogue}=await import('../studies/navigation-calculus-2/catalogue.mjs')
const data=catalogue()
const dir=fileURLToPath(new URL('../studies/navigation-calculus-2/',import.meta.url))
const modules=resolve(dir,'../../node_modules')
const out=await build({absWorkingDir:dir,tsconfig:resolve(dir,'../../tsconfig.json'),entryPoints:['app.jsx'],platform:'browser',bundle:true,write:false,
  jsx:'automatic',minify:true,target:'es2022',legalComments:'none',define:{'process.env.NODE_ENV':'"production"'},
  plugins:[{name:'probe-seam',setup(b){
    b.onResolve({filter:/^study:catalogue$/},()=>({path:'catalogue',namespace:'data'}))
    b.onLoad({filter:/.*/,namespace:'data'},()=>({loader:'json',contents:JSON.stringify(data)}))
    b.onResolve({filter:/domains\.mjs$/},a=>a.importer.endsWith('runtime.mjs')?{path:'domains',namespace:'seam'}:undefined)
    b.onLoad({filter:/.*/,namespace:'seam'},()=>({loader:'js',resolveDir:dir,
      contents:"import {domains as base} from './domains.mjs'\nimport {coldchain} from '../../reviewer/s5case.mjs'\nexport const domains=[...base,coldchain]"}))
  }}]})
const font=readFileSync(join(modules,'@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')).toString('base64')
const css=readFileSync(join(dir,'style.css'),'utf8')
const js=out.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; connect-src 'none'; base-uri 'none'">
<title>Multiverse · Navigation lab · reviewer probe</title>
<style>@font-face{font-family:Geist;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,${font})}${css}</style>
</head><body><div id="app"></div><script>${js}</script></body></html>`
const origin='http://s5-probe.invalid/'

const browser=await chromium.launch()
console.log('Chromium',browser.version(),'· in-memory bundle',js.length,'bytes · dataset',data.revision.slice(0,12),'· machines',data.machines.join(', '))
const issues=[],lines=[]
let failed=0
try{
  for(const [width,height] of [[1440,900],[390,844]]){
    const ctx=await browser.newContext({viewport:{width,height},reducedMotion:width<700?'reduce':'no-preference'})
    await ctx.route('**/*',r=>{
      if(r.request().url()===origin)return r.fulfill({contentType:'text/html; charset=utf-8',body:html})
      issues.push(width+' request '+r.request().url());return r.abort()
    })
    const p=await ctx.newPage()
    p.setDefaultTimeout(6000)
    p.on('pageerror',e=>issues.push(width+' pageerror '+e.message))
    const step=async(name,fn)=>{
      try{const note=await fn();lines.push('PASS · '+width+' · '+name+(note?'\n      '+note:''))}
      catch(e){failed++;lines.push('FAIL · '+width+' · '+name+'\n      '+String(e.message).split('\n').slice(0,6).join(' | '))}
    }
    const btn=name=>p.getByRole('button',{name,exact:true})
    const click=name=>btn(name).click()
    const title=()=>p.locator('h1').innerText()
    const field=async(name,value)=>{const box=p.getByRole('combobox',{name});await box.focus();await box.selectOption(value)}
    const norm=async l=>(await l.innerText()).replace(/\s+/g,' ').trim()
    const focus=()=>p.evaluate(()=>document.activeElement?.dataset.focus)
    const site=name=>p.locator('.sky').getByRole('button',{name,exact:true})
    const panel=p.getByTestId('coldchain'), reflection=p.locator('.reflection'), strip=p.locator('.contextBar')
    const find=async(query,id)=>{
      await p.locator('button.search').click()
      await p.getByRole('searchbox').fill(query)
      await p.locator('.results button[data-subject="'+id+'"]').click()
    }
    const axe=async label=>{
      const r=await new AxeBuilder({page:p}).analyze()
      for(const v of r.violations)issues.push(width+' axe '+label+' '+v.id+' ×'+v.nodes.length+' '+v.nodes[0].target)
      assert.equal(await p.evaluate(()=>document.body.scrollWidth>innerWidth),false,'horizontal overflow at '+label)
    }
    // Geometry of what is drawn: overlap between labels of different sites, clipping, and whether a label is inside the map frame.
    const geometry=()=>p.evaluate(()=>{
      const frame=document.querySelector('.sky').getBoundingClientRect()
      const boxes=[...document.querySelectorAll('.site')].flatMap(s=>[...s.querySelectorAll('.plate,.badge')].filter(e=>e.getClientRects().length).map(e=>{
        const r=e.getBoundingClientRect()
        return {pick:s.dataset.pick,part:e.className.split(' ')[0],l:r.left,t:r.top,r:r.right,b:r.bottom,clipped:e.scrollWidth>e.clientWidth+1}
      }))
      const overlaps=[]
      for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
        const a=boxes[i],b=boxes[j]
        if(a.pick===b.pick)continue
        const w=Math.min(a.r,b.r)-Math.max(a.l,b.l),h=Math.min(a.b,b.b)-Math.max(a.t,b.t)
        if(w>2&&h>2)overlaps.push(a.pick+'.'+a.part+' × '+b.pick+'.'+b.part+' '+Math.round(w)+'×'+Math.round(h))
      }
      const cut=boxes.filter(x=>x.l<frame.left-1||x.r>frame.right+1||x.t<frame.top-1||x.b>frame.bottom+1).map(x=>x.pick+'.'+x.part)
      return {frame:Math.round(frame.width)+'×'+Math.round(frame.height),count:boxes.length,overlaps,cut,clipped:boxes.filter(x=>x.clipped).map(x=>x.pick+'.'+x.part)}
    })
    const colour=l=>l.evaluate(e=>getComputedStyle(e).color)
    let X0,X1
    await p.goto(origin)
    await p.evaluate(()=>document.fonts.ready)

    await step('overview: an eighth world appears beside the seven; the strip still speaks for Harbour only',async()=>{
      assert.equal(await p.locator('.site').count(),8)
      await click('Return to overview')
      await field('Overlay','Evidence')
      const g=await geometry()
      const hidden=g.cut.some(x=>x.startsWith('clinic.'))
      if(hidden){
        await click('List')
        await p.locator('.list [data-focus="site:clinic"]').click()
        await click('Map')
      }else await site('Riverside clinic').click()
      assert.equal(await title(),'Riverside clinic')
      const badge=await site('Riverside clinic').getAttribute('aria-description')
      assert.equal(badge,'Formal · cold-chain procedure C1 · Incomplete log · Undetermined · hold')
      const text=await norm(strip)
      assert.match(text,/^Harbour R7 · Simulated · synthetic timing/)
      assert.ok(await panel.isVisible())
      await axe('overview')
      return 'map frame '+g.frame+' · strip while the clinic is selected: “'+text+'” · label overlaps '+JSON.stringify(g.overlaps)+
        ' · labels not wholly inside the frame '+JSON.stringify(g.cut)+(hidden?' · selected from the ordered list':'')
    })
    await step('decision panel: generic controls, three standings side by side, distinct colours for formal, observed, hypothetical and missing',async()=>{
      await find('V-17','cc-batch')
      assert.equal(await title(),'Give batch V-17 at 09:00?')
      assert.deepEqual(await p.getByRole('combobox',{name:'Overlay'}).locator('option').allInnerTexts(),['Structure','Evidence','Cost','Risk','Owner'])
      assert.equal(await panel.getByRole('combobox').count(),2)
      assert.equal(await panel.locator('.segments button').count(),4)
      assert.ok(await p.getByLabel('Logger download complete').isChecked())
      assert.equal(await panel.locator('.machineRoutes button').count(),1)
      assert.equal(await p.locator('.relation').count(),3)
      await field('Viewed at','550')
      const reading=panel.locator('.reading .result')
      assert.equal(await norm(reading),'Formal · cold-chain procedure C1 Quarantine · pharmacist decides')
      const rel=name=>panel.locator('.related').filter({hasText:name}).locator('.result')
      assert.equal(await norm(rel('Register shows')),'Observed · session register 4 doses given 09:05 · no release recorded')
      assert.equal(await norm(rel('Excursion')),'Derived · logger readings 60 min above 8.0 °C')
      const colours={formal:await colour(reading.locator('.standing')),observed:await colour(rel('Register shows').locator('.standing')),
        derived:await colour(rel('Excursion').locator('.standing'))}
      await field('Overlay','Risk')
      assert.equal(await norm(p.locator('.answer .result')),'Compared · procedure vs register Doses given against quarantine')
      colours.interpreted=await colour(p.locator('.answer .standing'))
      await field('Overlay','Evidence')
      await field('Read as','observed')
      assert.equal(await norm(reading),'Observed · session register 4 doses given 09:05 · no release recorded')
      await field('Read as','formal')
      X0=await norm(panel)
      assert.equal(await strip.getAttribute('data-kind'),'formal')
      await btn('Door alarm').focus();await click('Door alarm')
      X1=await norm(panel)
      assert.equal(await norm(reading),'Hypothetical · Door alarm Release permitted · note 15 min')
      assert.equal(await norm(rel('Register shows')),'Hypothetical · Door alarm · Original record only Not carried into this copy')
      colours.simulated=await colour(reading.locator('.standing'));colours.missing=await colour(rel('Register shows').locator('.standing'))
      assert.equal(await strip.getAttribute('data-kind'),'simulated')
      assert.match(await norm(strip),/Clinic V-17 · Hypothetical · Door alarm · as of 09:10 · read as Procedure/)
      assert.equal(new Set([colours.formal,colours.observed,colours.simulated,colours.missing]).size,4)
      assert.equal(await btn('Door alarm').getAttribute('aria-pressed'),'true')
      await axe('decision')
      return JSON.stringify(colours)
    })
    await step('map and ordered text give the same marked answers for all five clinic subjects; labels measured',async()=>{
      const map={}
      for(const s of await p.locator('.site').all())map[await s.getAttribute('data-pick')]=await s.getAttribute('aria-description')
      const g=await geometry()
      const visible=await p.locator('.site .badge').evaluateAll(es=>es.filter(e=>e.getClientRects().length).length)
      await click('List')
      const list={}
      for(const row of await p.locator('.list li').all()){
        const id=(await row.locator('button[data-focus]').first().getAttribute('data-focus')).slice(5)
        list[id]=(await row.locator('.result .standing').innerText())+' · '+(await row.locator('.result > span').nth(1).innerText())
      }
      await click('Map')
      assert.deepEqual(Object.keys(map).sort(),['cc-batch','cc-calc','cc-log','cc-register','cc-rule'])
      assert.deepEqual(list,map)
      assert.ok(Object.values(map).every(x=>x.startsWith('Hypothetical · Door alarm')))
      assert.equal(visible,5)
      assert.deepEqual(g.clipped,[])
      return 'map frame '+g.frame+' · label overlaps between sites '+JSON.stringify(g.overlaps)+' · labels not wholly inside the frame '+JSON.stringify(g.cut)
    })
    await step('guarded trace into the computation, then into the reader implementation in another world, then Inspect',async()=>{
      await click('Trace the excursion')
      assert.equal(await title(),'Excursion minutes')
      assert.equal(await norm(panel.locator('.reading .result')),'Hypothetical · Door alarm 15 min above 8.0 °C')
      const code=panel.locator('details')
      assert.equal((await code.locator('summary').innerText()).trim(),'Implementation · s5case.mjs')
      assert.ok((await code.locator('pre').textContent()).includes('SHA-256 '+data.sources[SRC]))
      assert.ok(await p.locator('aside').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
      await p.locator('.relation').filter({hasText:'Inspect the reader implementation'}).click()
      assert.equal(await title(),'Permitted answer')
      assert.ok((await norm(p.locator('aside'))).includes(data.sources['build_tenants/main/studies/navigation-calculus-2/runtime.mjs']))
      assert.equal(await panel.count(),0)
      await p.locator('button[data-focus=inspect]').click()
      assert.equal(await title(),'Origin visit')
      await reflection.locator('summary').first().click()
      const text=await norm(reflection)
      for(const part of ['lens · rev 1','cc-calc · Inspect the reader implementation · cc-calc#1','Prior visit · cc-calc · Clinic V-17 · Hypothetical · Door alarm · as of 09:10',
        'cc-batch · Trace the excursion · cc-batch#3','V-17 · Door alarm','15 min above 8.0 °C'])assert.ok(text.includes(part),part)
      await axe('inspect')
    })
    await step('save, reload, resume, then return: the trial and then the original decision read exactly as left, focus restored',async()=>{
      const before=await norm(reflection)
      await click('Save place')
      await p.reload()
      assert.equal(await p.locator('.site').count(),8)
      await click('Places and dataset');await click('Resume saved place')
      assert.equal(await title(),'Origin visit')
      await reflection.locator('summary').first().click()
      assert.equal(await norm(reflection),before)
      await click('Back');await click('Back');await click('Back')
      assert.equal(await title(),'Give batch V-17 at 09:00?')
      assert.equal(await norm(panel),X1)
      assert.equal(await focus(),'link:cc-batch#3')
      await click('Back')
      assert.equal(await norm(panel),X0)
      assert.equal(await focus(),'case:alarm')
      assert.equal(await btn('Original').getAttribute('aria-pressed'),'true')
      assert.equal(await p.getByLabel('Viewed at').inputValue(),'550')
    })
    await step('partial evidence, a refused hop, and the fixed Owner question inside a copy',async()=>{
      await find('V-17','cc-batch')
      await field('Overlay','Evidence')
      await click('Door alarm')
      await p.getByLabel('Logger download complete').uncheck()
      assert.equal(await norm(panel.locator('.reading .result')),'Hypothetical · Door alarm · Incomplete log Undetermined · hold')
      assert.equal(await panel.locator('.reading .result').getAttribute('data-kind'),'missing')
      await click('30-min rule')
      assert.equal(await norm(panel.locator('.reading .result')),'Hypothetical · 30-min rule Quarantine · pharmacist decides')
      await click('No log')
      assert.equal(await norm(panel.locator('.reading .result')),'Hypothetical · No log · Log unavailable Decision unknown')
      await click('Trace the excursion')
      await p.getByText('Machine refused this connection').first().waitFor()
      assert.equal(await title(),'Give batch V-17 at 09:00?')
      await field('Overlay','Owner')
      assert.equal(await norm(p.locator('.answer .result')),'Formal · catalogue Duty pharmacist')
      await field('Overlay','Cost')
      assert.equal(await norm(p.locator('.answer .result')),'Hypothetical · No log · Log unavailable Loss unknown')
      await axe('refusal')
    })
    await ctx.close()
  }
}finally{await browser.close()}
for(const l of lines)console.log(l)
console.log(issues.length?'ISSUES\n'+issues.join('\n'):'No page errors, no outbound requests, no axe violations at the checked states')
console.log('\ns5d',lines.length-failed,'passed',failed,'failed')
process.exitCode=failed||issues.length?1:0
