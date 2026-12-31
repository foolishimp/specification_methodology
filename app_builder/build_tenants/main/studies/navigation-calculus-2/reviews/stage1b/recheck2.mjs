// Reviewer recheck 2: the pinned offline page. Standing of Original timing in every representation.
import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { pathToFileURL, fileURLToPath } from 'node:url'
const file=fileURLToPath(new URL('../dist/multiverse-lab/navigation-calculus-2/index.html',import.meta.url))
console.log('page sha256',createHash('sha256').update(await readFile(file)).digest('hex'))
const browser=await chromium.launch(), problems=[]
const flat=s=>(s??'').replace(/\s+/g,' ').trim()
try{
  for(const [width,height] of [[1440,900],[390,844]]){
    const ctx=await browser.newContext({offline:true,viewport:{width,height}})
    const p=await ctx.newPage(); p.setDefaultTimeout(4000)
    p.on('pageerror',e=>problems.push('pageerror '+e.message))
    await p.goto(pathToFileURL(file).href)
    const btn=name=>p.getByRole('button',{name,exact:true})
    const field=(name,value)=>p.getByRole('combobox',{name}).selectOption(value)
    const find=async id=>{await p.locator('button.search').click();await p.getByRole('searchbox').fill(id)
      await p.locator('.results button').filter({has:p.locator('small').filter({hasText:id+' ·'})}).first().click()}
    const q=sel=>p.evaluate(s=>{const e=document.querySelector(s);return e?{text:e.innerText,kind:e.dataset.kind??e.querySelector('[data-kind]')?.dataset.kind??null}:null},sel)
    const show=async label=>{
      const a=await q('.answer'), bar=await q('.contextBar')
      console.log(width,label,JSON.stringify({kicker:flat((await q('.kicker .eyebrow')).text),origin:flat((await q('.origin')).text),
        answer:flat(a?.text),kind:a?.kind,bar:flat(bar?.text),barKind:bar?.kind,meter:flat((await q('[data-testid=meter]'))?.text).slice(0,330)}))
      const all=flat(await p.locator('main').innerText())
      return all
    }
    // Original timing: inspector, context strip
    await find('terminal'); await field('Overlay','Evidence')
    let text=await show('terminal original')
    if(/Observed|recorded fixture/i.test(text))problems.push(width+' terminal still says observed/recorded: '+text.match(/.{40}(Observed|recorded fixture).{40}/i)?.[0])
    // same subject in map badge and list row on its enclosing surface, and at the overview
    await btn('Drill up').click()
    for(const overlay of ['Evidence','Cost','Risk']){
      await field('Overlay',overlay)
      const site=p.locator('.sky [data-pick=terminal]')
      const badge=flat(await site.locator('.badge').innerText().catch(()=>'(hidden)')), aria=await site.getAttribute('aria-description')
      await btn('List').click()
      const row=flat(await p.locator('[data-focus="site:terminal"] .result').innerText())
      const others=await p.locator('.list li').evaluateAll(l=>l.map(e=>e.querySelector('b').innerText+' => '+e.querySelector('.result').innerText.replace(/\s+/g,' ')))
      await btn('Map').click()
      console.log(width,'harbour surface',overlay,JSON.stringify({badge,aria,row}))
      if(overlay==='Evidence')console.log(width,'harbour list rows',JSON.stringify(others))
      if(flat(aria)!==row.replace(/ (?=[^·]*$)/,' · ')&&!aria.includes(row.split(' ').slice(-2).join(' ')))problems.push(width+' map/list differ '+overlay)
      if(/Observed/.test(badge+aria+row))problems.push(width+' observed in map/list '+overlay)
    }
    await btn('Return to overview').click()
    const hb=p.locator('.sky').getByRole('button',{name:'Harbour Works',exact:true})
    console.log(width,'overview',JSON.stringify({aria:await hb.getAttribute('aria-description'),bar:flat((await q('.contextBar')).text),barKind:(await q('.contextBar')).kind}))
    // retained evidence, unrelated subject, missing value, R9 on each branch
    await find('run0'); await field('Overlay','Evidence'); await show('run0 retained')
    await find('harbour-replay'); await show('harbour-replay')
    await find('m2'); await show('m2 namesake')
    await find('supply'); await show('supply unrelated')
    await find('r7'); await show('r7 12:05 before receipt')
    await field('Knowledge time','420'); await show('r7 12:07')
    await find('r9'); await field('Knowledge time','360')
    const r9=[]
    for(const b of ['Original','Faster','Queued']){await btn(b).click();r9.push(b+' => '+flat((await q('.answer')).text)+' ['+(await q('.answer')).kind+']')}
    console.log(width,'r9 by branch',JSON.stringify(r9))
    if(new Set(r9.map(x=>x.split(' => ')[1])).size!==1)problems.push(width+' r9 differs by branch')
    // kept row and capture carry the Original standing; survives save and resume
    await find('terminal'); await btn('Original').click().catch(()=>{})
    await field('Knowledge time','300'); await field('Overlay','Risk')
    await btn('Keep subject').click()
    await p.locator('button[data-focus=inspect]').click()
    const refl=flat((await q('.reflection')).text)
    console.log(width,'capture',JSON.stringify(refl.slice(0,260)),'… Case source:',refl.match(/Case source (.{0,60})/)?.[1])
    await btn('Save place').click(); await p.reload()
    await btn('Places and dataset').click(); await btn('Resume saved place').click()
    const again=flat((await q('.reflection')).text)
    if(again!==refl)problems.push(width+' capture changed across resume')
    await btn('Kept subjects').click()
    const kept=flat(await p.locator('.results button').first().innerText())
    console.log(width,'kept row',JSON.stringify(kept))
    if(/Observed · re|recorded fixture/.test(refl.replace('Observed · local reader snapshot','')+kept))problems.push(width+' observed in capture/kept')
    await ctx.close()
  }
  console.log(problems.length?'PROBLEMS '+JSON.stringify(problems,null,1):'No problems flagged')
}finally{await browser.close()}
