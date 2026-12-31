// Stage 5 probe C. The SUPPLIED offline page, unmodified, opened from disk with
// the network disabled. Nothing is rebuilt and nothing is injected except a
// storage-write counter. Reviewer-derived journey: a G7 decision, an isolated
// calendar alternative, its evidence, the Project recovery machinery with an edited
// library, the implementation excerpt checked against the file on disk, inspect,
// save, reload, resume and return to the same decision.
// Revision note: the first run failed one focus assertion at both sizes. The probe
// changed the case with selectOption without focusing the control, so the page
// correctly restored the last focused control (Keep). The probe now focuses the
// select first, as a person would. No other expectation changed.
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'

const root=new URL('../../../',import.meta.url)
const file=new URL('build_tenants/main/dist/multiverse-lab/navigation-calculus-2/index.html',root)
const sha=x=>createHash('sha256').update(x).digest('hex')
assert.equal(sha(readFileSync(file)),'c9d2d124651f0b7a2cf201a0bbf4452f0ed27b8bacd68a1e2ad6c4246e570382')
const d=JSON.parse(readFileSync(new URL('build_tenants/main/dist/multiverse-lab/navigation-calculus-2/dataset.json',root),'utf8'))
const modelFile='build_tenants/main/code/projects/model.ts'
const modelText=readFileSync(new URL(modelFile,root),'utf8')
const suppliedProject=JSON.parse(readFileSync(new URL('examples/project-recovery/project.json',root),'utf8'))
const storeKey='multiverse.navigation.study2.machines.private'

const browser=await chromium.launch()
console.log('Chromium',browser.version(),'· page',fileURLToPath(file))
const issues=[],lines=[]
let failed=0
try{
  for(const [width,height] of [[1440,900],[390,844]]){
    const ctx=await browser.newContext({offline:true,viewport:{width,height},reducedMotion:width<700?'reduce':'no-preference'})
    await ctx.addInitScript(()=>{
      const log=JSON.parse(sessionStorage.getItem('probeWrites')||'[]')
      for(const name of ['setItem','removeItem','clear']){
        const original=Storage.prototype[name]
        Storage.prototype[name]=function(...args){
          if(this===localStorage){log.push(name);original.call(sessionStorage,'probeWrites',JSON.stringify(log))}
          return original.apply(this,args)
        }
      }
    })
    const p=await ctx.newPage()
    p.setDefaultTimeout(6000)
    p.on('pageerror',e=>issues.push(width+' pageerror '+e.message))
    p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))issues.push(width+' request '+r.url())})
    const step=async(name,fn)=>{
      try{const note=await fn();lines.push('PASS · '+width+' · '+name+(note?'\n      '+note:''))}
      catch(e){failed++;lines.push('FAIL · '+width+' · '+name+'\n      '+String(e.message).split('\n').slice(0,5).join(' | '))}
    }
    const btn=name=>p.getByRole('button',{name,exact:true})
    const click=name=>btn(name).click()
    const title=()=>p.locator('h1').innerText()
    const field=async(name,value)=>{
      const box=p.getByRole('combobox',{name})
      await box.focus()
      await box.selectOption(value)
    }
    const norm=async l=>(await l.innerText()).replace(/\s+/g,' ').trim()
    const focus=()=>p.evaluate(()=>document.activeElement?.dataset.focus)
    const writes=()=>p.evaluate(()=>JSON.parse(sessionStorage.getItem('probeWrites')||'[]'))
    const find=async id=>{
      await p.locator('button.search').click()
      await p.getByRole('searchbox').fill(id)
      await p.locator('.results button[data-subject="'+id+'"]').click()
    }
    const follow=text=>p.locator('.relation').filter({hasText:text}).first().click()
    const settlement=p.getByTestId('settlement'), replay=p.getByTestId('recovery'), reflection=p.locator('.reflection')
    const dataIn=async name=>JSON.parse(await replay.locator('details').filter({has:p.locator('summary').filter({hasText:name})}).locator('pre').textContent())
    const axe=async label=>{
      const r=await new AxeBuilder({page:p}).analyze()
      for(const v of r.violations)issues.push(width+' axe '+label+' '+v.id+' ×'+v.nodes.length)
      assert.equal(await p.evaluate(()=>document.body.scrollWidth>innerWidth),false,'horizontal overflow at '+label)
    }
    let D0,D1,T1,dueLink
    await p.goto(file.href)
    await p.evaluate(()=>document.fonts.ready)

    await step('original decision reads USD 4,250.00 due Tuesday 10 March with the correction excluded',async()=>{
      assert.equal(await title(),'Multiverse')
      await find('payable');await field('Overlay','Evidence')
      assert.equal(await title(),'Proposed payable')
      D0=await norm(settlement)
      assert.match(D0,/Derived · synthetic G7 USD 4,250\.00 · due Tuesday 10 March 2026/)
      assert.match(D0,/Correction · 16:05 · USD 3\.60 \/ MMBtu · after cutoff · excluded/)
      assert.doesNotMatch(D0,/Hypothetical/)
      await click('Keep subject')
      await axe('decision')
    })
    await step('isolated Calendar B copy moves only the due date and is marked wherever it shows',async()=>{
      await field('Settlement case','migrate')
      D1=await norm(settlement)
      assert.match(D1,/Hypothetical · Calendar B USD 4,250\.00 · due Monday 9 March 2026/)
      assert.match(D1,/Copy only\. Original cutoff 16:00 UTC and calendar A remain pinned\. Fresh review required\./)
      assert.match(await norm(p.locator('.contextBar')),/Hypothetical · Calendar B/)
      await click('Drill up')
      assert.equal(await title(),'G7 settlement')
      const strip=await norm(p.locator('.contextBar'))
      assert.match(strip,/Hypothetical · Calendar B.*Evidence · USD 4,250\.00 · due Monday 9 March 2026/)
      await click('List')
      assert.match(await norm(p.locator('li.chosen .result')),/Hypothetical · Calendar B.*Monday 9 March 2026/)
      await click('Map')
      await click('Return to overview')
      assert.equal(await title(),'All worlds')
      const overview=await norm(p.locator('.contextBar'))
      const desk=await p.locator('.sky').getByRole('button',{name:'Trading desk',exact:true}).getAttribute('aria-description')
      assert.doesNotMatch(overview+' '+desk,/4,250|Monday|Calendar B/)
      await click('Back');await click('Back')
      assert.equal(await title(),'Proposed payable')
      assert.equal(await norm(settlement),D1)
      return 'All worlds strip: “'+overview+'” · Trading desk: “'+desk+'”'
    })
    await step('follow the due date to its evidence inside the copy',async()=>{
      dueLink=d.nodes.payable.links.find(l=>l.label==='Due day').id
      await follow('Due day')
      assert.equal(await title(),'Settlement calendar')
      T1=await norm(settlement)
      assert.match(T1,/Hypothetical · Calendar B Monday 9 March 2026/)
      assert.match(T1,/Calendar B · 2026-03-07 closed → 2026-03-08 closed → 2026-03-09 open/)
    })
    await step('cross into the Project recovery machinery; an edited library conflicts and the supplied project is untouched',async()=>{
      assert.deepEqual(await writes(),[])
      await find('replay/decision')
      assert.equal(await title(),'Can I reach the saved place?')
      assert.match(await norm(replay.locator('.reading')),/Observed · local execution.*transfer@1\/place/)
      assert.deepEqual(await dataIn('Original project'),suppliedProject)
      const clear=await dataIn('Returned project')
      assert.deepEqual([clear.view.selection.item,clear.trail.length],['place',8])
      await field('Model library','changed')
      const text=await norm(replay)
      assert.match(text,/Hypothetical · Edit transfer@1/);assert.match(text,/Recovery · conflict/);assert.match(text,/1 support gap/)
      assert.doesNotMatch(await norm(replay.locator('.reading')),/Observed/)
      const refused=await dataIn('Returned project')
      assert.deepEqual([refused.view.selection.item,refused.trail.length],['match',7])
      assert.deepEqual(await dataIn('Original project'),suppliedProject)
      assert.deepEqual(refused.kept,suppliedProject.kept)
    })
    await step('trace the refusal into the implementation; the excerpt, line and digest match the file on disk',async()=>{
      await click('See the outcome');assert.equal(await title(),'Returned state')
      await click('Trace the action');assert.equal(await title(),'Follow or refuse')
      await click('Check admission');assert.equal(await title(),'Revision check')
      const code=replay.locator('details').first()
      const summary=await code.locator('summary').innerText()
      const shown=await code.locator('pre').textContent()
      const [path,digest,,...rest]=shown.split('\n')
      const excerpt=rest.join('\n')
      assert.equal(path,modelFile)
      assert.equal(digest,'SHA-256 '+sha(modelText))
      const at=modelText.indexOf(excerpt)
      assert.ok(at>=0&&excerpt.includes('export function stamp')&&excerpt.includes('export function findModel'))
      const line=modelText.slice(0,at).split('\n').length
      assert.equal(summary.trim(),'Implementation · model.ts L'+line)
      const note=await norm(replay)
      const stamps=note.match(/Saved ([0-9a-f]{16}) · local ([0-9a-f]{16})/)
      assert.ok(stamps&&stamps[1]!==stamps[2])
      assert.equal(stamps[1],suppliedProject.members.find(m=>m.model==='transfer').stamp)
      const inner=await dataIn('Generated Project')
      assert.deepEqual([inner.view.selection.item,inner.trail.at(-1).selection.item],['match','update'])
      await axe('implementation')
      return summary.trim()+' · '+excerpt.split('\n').length+' lines · saved '+stamps[1]+' against edited '+stamps[2]
    })
    await step('inspect, save explicitly, reload and resume: one storage write, the capture names the route',async()=>{
      await p.locator('button[data-focus=inspect]').click()
      assert.equal(await title(),'Origin visit')
      const origin=await norm(reflection)
      for(const part of ['replay/match','Edit transfer@1','replay/update · Check admission','Recovery · conflict'])assert.ok(origin.includes(part),part)
      assert.deepEqual(await writes(),[])
      await click('Save place')
      assert.deepEqual(await writes(),['setItem'])
      const saved=JSON.parse(await p.evaluate(k=>localStorage.getItem(k),storeKey))
      assert.equal(saved.revision,d.revision)
      assert.equal(saved.visit.cases['settlement@1'].scenario,'migrate')
      await p.reload()
      assert.equal(await title(),'Multiverse')
      await click('Places and dataset');await click('Resume saved place')
      assert.equal(await title(),'Origin visit')
      assert.equal(await norm(reflection),origin)
    })
    await step('return: six Backs to the evidence, one to the copy, one to the original decision, all text identical',async()=>{
      let n=0
      while(await title()!=='Settlement calendar'){await click('Back');n++;assert.ok(n<12,'too many Backs')}
      assert.equal(n,6)
      assert.equal(await norm(settlement),T1)
      await click('Back')
      assert.equal(await title(),'Proposed payable')
      assert.equal(await norm(settlement),D1)
      assert.equal(await p.getByLabel('Settlement case').inputValue(),'migrate')
      assert.equal(await focus(),'link:'+dueLink)
      await click('Back')
      assert.equal(await norm(settlement),D0)
      assert.equal(await p.getByLabel('Settlement case').inputValue(),'original')
      assert.equal(await p.getByLabel('As of UTC').inputValue(),'970')
      assert.equal(await focus(),'option:scenario')
    })
    await step('later: the kept visit reopens the same original decision from another machine; still one storage write',async()=>{
      await find('replay/result')
      assert.match(await norm(replay.locator('.reading')),/Observed · local execution/)
      await click('Kept subjects')
      await p.locator('.results button[data-subject="payable"]').click()
      assert.equal(await norm(settlement),D0)
      assert.ok(await btn('Remove from kept').isVisible())
      assert.deepEqual(await writes(),['setItem'])
      await axe('return')
    })
    await ctx.close()
  }
}finally{await browser.close()}
for(const l of lines)console.log(l)
console.log(issues.length?'ISSUES\n'+issues.join('\n'):'No page errors, no non-local requests, no axe violations at the checked states')
console.log('\ns5c',lines.length-failed,'passed',failed,'failed')
process.exitCode=failed||issues.length?1:0
