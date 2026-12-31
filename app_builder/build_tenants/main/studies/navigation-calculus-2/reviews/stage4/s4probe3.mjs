// Stage 4 reviewer probe 3: executed behaviour or illustration?
// The frozen page is read into memory and served, unchanged or with ONE edit inside
// the bundled Product code, through an intercepted fake address. Nothing is written
// to disk and every other request is aborted. If the display were canned it would not
// follow the edits; if it is executed it must follow them exactly as predicted.
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'

const rootDir=resolve(fileURLToPath(new URL('.',import.meta.url)),'../../..')
const html=readFileSync(resolve(rootDir,'build_tenants/main/dist/multiverse-lab/navigation-calculus-2/index.html'),'utf8')
const supplied=JSON.parse(readFileSync(resolve(rootDir,'examples/project-recovery/project.json'),'utf8'))
console.log('frozen page sha256',createHash('sha256').update(html).digest('hex'))
const count=(s,x)=>s.split(x).length-1
const mutants={
  control:null,
  focusPrefix:['"edge-"+','"EDGE-"+'],                  // connectionPlace in state.ts
  doublePush:['trail:[...t,k]','trail:[...t,k,k]'],     // visit() inside update in state.ts
  refusalText:['is unavailable. Use Import JSON','is UNAVAILABLE-MUTANT. Use Import JSON'] // explain() in state.ts
}
const out=[]; let failures=0
const ok=(name,cond,extra='')=>{if(!cond)failures++;out.push((cond?'PASS ':'FAIL ')+name+(extra!==''?' · '+extra:''))}
const browser=await chromium.launch()
try{
  for(const [name,edit] of Object.entries(mutants)){
    let body=html
    if(edit){
      ok(name+': edit site is unique in the page',count(html,edit[0])===1,String(count(html,edit[0])))
      body=html.replace(edit[0],edit[1])
    }
    const ctx=await browser.newContext({viewport:{width:1280,height:900}})
    const stray=[], errors=[]
    await ctx.route('**/*',route=>{
      const url=route.request().url()
      if(url==='http://lab.invalid/index.html')return route.fulfill({status:200,contentType:'text/html; charset=utf-8',body})
      stray.push(url)
      return route.abort()
    })
    const p=await ctx.newPage()
    p.setDefaultTimeout(6000)
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto('http://lab.invalid/index.html')
    const replay=p.getByTestId('recovery')
    const dataIn=async n=>JSON.parse(await replay.locator('details').filter({has:p.locator('summary').filter({hasText:n})}).locator('pre').textContent())
    const norm=async l=>(await l.innerText()).replace(/\s+/g,' ')
    const field=(n,v)=>p.getByRole('combobox',{name:n}).selectOption(v)
    await p.getByRole('button',{name:'Run project recovery',exact:true}).click()
    const after=await dataIn('Returned project'), steps=await dataIn('Messages and results')
    const trace=await replay.locator('pre.steps').innerText()
    const original=await dataIn('Original project')
    ok(name+': supplied project shown unchanged',JSON.stringify(original)===JSON.stringify(supplied))
    const pushed=after.trail.slice(supplied.trail.length).map(v=>v.focus)
    if(name==='control'){
      ok('control: trail 6 → 8, pushed focus edge-…, selection place',after.trail.length===8&&pushed.every(f=>f.startsWith('edge-'))&&after.view.selection.item==='place',trace.replace(/\n/g,' ; '))
    }
    if(name==='focusPrefix'){
      ok('focusPrefix: Product messages and the two pushed trail entries now carry EDGE-, the six supplied entries do not',
        steps.every(s=>s.message.fromFocus.startsWith('EDGE-'))&&pushed.length===2&&pushed.every(f=>f.startsWith('EDGE-'))&&
        JSON.stringify(after.trail.slice(0,6))===JSON.stringify(supplied.trail),pushed.map(f=>f.slice(0,24)).join(' , '))
      await p.getByRole('button',{name:'See the outcome',exact:true}).click()
      const inner=await dataIn('Generated Project')
      ok('focusPrefix: the inner generated Project hop also carries EDGE-',inner.trail.at(-1).focus.startsWith('EDGE-'),inner.trail.at(-1).focus.slice(0,40))
    }
    if(name==='doublePush'){
      ok('doublePush: each accepted Follow now grows the trail by two (6 → 8 → 10)',after.trail.length===10&&/trail 6 → 8/.test(trace)&&/trail 8 → 10/.test(trace)&&after.view.selection.item==='place',trace.replace(/\n/g,' ; '))
      ok('doublePush: reading follows the changed computation',/Trail 8 → 10/.test(JSON.stringify(await dataIn('Generated Model'))))
      await field('Project action','back')
      const back=await dataIn('Returned project')
      ok('doublePush: Product Back pops one of the doubled entries (match · 9)',back.trail.length===9&&back.view.selection.item==='match',back.view.selection.item+' · '+back.trail.length)
      await p.getByRole('button',{name:'See the outcome',exact:true}).click()
      await p.getByRole('button',{name:'Trace the action',exact:true}).click()
      const impl=await replay.locator('details').first().locator('pre').textContent()
      out.push('INFO doublePush: Implementation excerpt still reads "trail:[...trail,origin]" = '+impl.includes('trail:[...trail,origin]')+
        ' and still shows SHA-256 233e6168… = '+impl.includes('233e6168e28eb8c38ee2239e7293340e66f156c1959bd3bfb1fd24d070d69455')+
        ' ; standing still "Observed · local execution" = '+/Observed · local execution/.test(await norm(replay)))
    }
    if(name==='refusalText'){
      await field('Model library','missing')
      const refused=await dataIn('Messages and results')
      ok('refusalText: the refusal shown under Omit transfer is the reducer\'s own string',/UNAVAILABLE-MUTANT/.test(refused[1].error)&&/UNAVAILABLE-MUTANT/.test(await norm(replay)),refused[1].error.slice(0,60))
    }
    ok(name+': no page error, no request beyond the served document',errors.length===0&&stray.length===0,[...errors,...stray].join(' | '))
    await ctx.close()
  }
}finally{await browser.close()}
console.log(out.join('\n'))
console.log('\n'+(failures?failures+' FAILED':'all checks passed'))
