// Stage 4 reviewer probe 2: the frozen offline page in Chromium, compared with
// direct Product execution performed here in Node. Read-only on the candidate.
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {isDeepStrictEqual} from 'node:util'
import {Model,stamp} from '../code/projects/model.ts'
import {Project,update} from '../code/projects/state.ts'

const rootDir=resolve(fileURLToPath(new URL('.',import.meta.url)),'../../..')
const file=p=>resolve(rootDir,p)
const text=p=>readFileSync(file(p),'utf8')
const sha=s=>createHash('sha256').update(s).digest('hex')
const pagePath='build_tenants/main/dist/multiverse-lab/navigation-calculus-2/index.html'
const pageSha=sha(readFileSync(file(pagePath)))
console.log('page sha256',pageSha,pageSha==='c9d2d124651f0b7a2cf201a0bbf4452f0ed27b8bacd68a1e2ad6c4246e570382'?'(pinned)':'(NOT THE PINNED PAGE)')
const d=JSON.parse(text('build_tenants/main/dist/multiverse-lab/navigation-calculus-2/dataset.json'))
const stateSha=sha(text('build_tenants/main/code/projects/state.ts')), modelSha=sha(text('build_tenants/main/code/projects/model.ts'))

const key=p=>JSON.stringify('item' in p?[p.model,p.revision,p.item]:[p.model,p.revision])
const linkKey=l=>JSON.stringify([l.from,l.kind,l.input,l.label,key(l.to)])
const raw=()=>JSON.parse(text('examples/project-recovery/models.json'))
const supplied=JSON.parse(text('examples/project-recovery/project.json'))
const rawLink=(model,from,label)=>raw().find(m=>m.id===model).links.find(l=>l.from===from&&l.label===label)
const focusOf=l=>'edge-'+key(l.to)+'-out-'+linkKey(l)
function library(kind){
  const all=raw()
  if(kind==='original')return all
  if(kind==='missing')return all.filter(m=>m.id!=='transfer')
  return all.map(m=>m.id!=='transfer'?m:kind==='newer'?{...m,revision:'2'}:{...m,summary:m.summary+' (edited copy)'})
}
function oracle(lib,action){
  const models=library(lib).map(m=>Model.parse(m))
  let project=Project.parse(supplied)
  const steps=[]
  const run=message=>{
    const r=update(project,models,message)
    steps.push({message,error:r.error??null,before:project.view,after:r.project.view})
    project=r.project
  }
  for(const l of action==='rule'?[rawLink('recovery','gap','uses')]:[rawLink('recovery','gap','uses'),rawLink('recovery','match','reads')])
    run({type:'follow',link:l,fromFocus:focusOf(l)})
  if(action==='back')run({type:'back'})
  return {steps,after:project,models}
}

const out=[]; let failures=0
const ok=(name,cond,extra='')=>{if(!cond)failures++;out.push((cond?'PASS ':'FAIL ')+name+(extra!==''?' · '+extra:''))}
const browser=await chromium.launch()
console.log('Chromium',browser.version())
try{
  for(const [width,height] of [[1440,900],[390,844]]){
    const tag='['+width+'] '
    const ctx=await browser.newContext({offline:true,viewport:{width,height},reducedMotion:width<700?'reduce':'no-preference'})
    const p=await ctx.newPage()
    p.setDefaultTimeout(6000)
    const errors=[], requests=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('data:'))requests.push(r.url())})
    const btn=name=>p.getByRole('button',{name,exact:true})
    const click=name=>btn(name).click()
    const h1=()=>p.locator('h1').innerText()
    const field=(name,value)=>p.getByRole('combobox',{name}).selectOption(value)
    const replay=p.getByTestId('recovery')
    const norm=async l=>(await l.innerText()).replace(/\s+/g,' ')
    const dataIn=async name=>JSON.parse(await replay.locator('details').filter({has:p.locator('summary').filter({hasText:name})}).locator('pre').textContent())
    const rawIn=name=>replay.locator('details').filter({has:p.locator('summary').filter({hasText:name})}).locator('pre').textContent()
    const focus=()=>p.evaluate(()=>document.activeElement?.dataset.focus??null)
    const storage=()=>p.evaluate(()=>[localStorage.length,sessionStorage.length])
    const place=async()=>({
      title:await h1(),aside:await p.locator('aside[aria-label=Inspector]').evaluate(e=>e.textContent),
      overlay:await p.getByRole('combobox',{name:'Overlay'}).inputValue(),
      selected:await p.locator('button.site.selected').evaluateAll(l=>l.map(e=>e.dataset.pick+'@'+e.style.left+','+e.style.top))
    })
    const agree=async(lib,action,label)=>{
      const o=oracle(lib,action)
      ok(tag+label+' Messages and results = direct Product ('+lib+'/'+action+')',isDeepStrictEqual(await dataIn('Messages and results'),o.steps))
      ok(tag+label+' Returned project = direct Product',isDeepStrictEqual(await dataIn('Returned project'),o.after),
        o.after.view.selection.item+' · trail '+o.after.trail.length)
      ok(tag+label+' Original project = supplied file',isDeepStrictEqual(await dataIn('Original project'),supplied))
      return o
    }
    await p.goto(pathToFileURL(file(pagePath)).href)
    await p.evaluate(()=>document.fonts.ready)
    await p.evaluate(()=>{
      window.reviewWrites=[]
      for(const name of ['setItem','removeItem','clear']){
        const original=Storage.prototype[name]
        Storage.prototype[name]=function(...a){window.reviewWrites.push(name+':'+a[0]);return original.apply(this,a)}
      }
    })
    ok(tag+'opens at Multiverse with empty Web Storage',await h1()==='Multiverse'&&isDeepStrictEqual(await storage(),[0,0]))
    const home=await place()

    // A. Concrete decision, by keyboard: shortcut then first trace hop.
    await p.locator('button[data-focus=shortcut]').focus()
    await p.keyboard.press('Enter')
    ok(tag+'decision reached by keyboard',await h1()==='Can I reach the saved place?')
    await agree('original','target','decision')
    ok(tag+'decision reading standing',/Observed · local execution.*Follow “reads” → transfer@1\/place/.test(await norm(replay.locator('.reading'))),await norm(replay.locator('.reading')))
    ok(tag+'node itself marked authored design',/Formal · runtime design/.test(await p.locator('small.origin').innerText()),await p.locator('small.origin').innerText())
    const decision=await place()
    await btn('See the outcome').focus()
    await p.keyboard.press('Enter')
    ok(tag+'Returned state',await h1()==='Returned state')
    let inner=await dataIn('Generated Project')
    ok(tag+'inner Product project: decision → result',inner.view.selection.item==='result'&&inner.trail.at(-1).selection.item==='decision'&&inner.trail.length===2)
    const result=await place()

    // B. Into the mechanism.
    await click('Trace the action')
    ok(tag+'Follow or refuse',await h1()==='Follow or refuse')
    const impl=replay.locator('details').first()
    let code=await impl.locator('pre').textContent(), head=await impl.locator('summary').textContent()
    const lines=text('build_tenants/main/code/projects/state.ts').split('\n')
    const body=code.split('\n\n').slice(1).join('\n\n')
    ok(tag+'mechanism excerpt = state.ts L161 text with full-file SHA-256',head.includes('state.ts L161')&&code.includes('SHA-256 '+stateSha)&&
      lines.slice(160,160+body.split('\n').length).join('\n').trimEnd()===body&&body.startsWith('export function update'),head)
    const mechanism=await place()
    await click('Check admission')
    ok(tag+'Revision check',await h1()==='Revision check')
    code=await impl.locator('pre').textContent()
    ok(tag+'admission excerpt = model.ts with full-file SHA-256',code.includes('SHA-256 '+modelSha)&&code.includes('export function findModel')&&code.includes('export function stamp'))
    const o0=await agree('original','target','admission')
    let lib=await dataIn('Member and library')
    const myStamp=stamp(o0.models.find(m=>m.id==='transfer'))
    ok(tag+'member/library stamps = direct Product stamp()',lib.member.stamp===myStamp&&lib.available.find(m=>m.model==='transfer').stamp===myStamp,myStamp)
    const before=await place()

    // C. Alternative at the mechanism, then a hop inside the alternative.
    await field('Model library','changed')
    const o1=await agree('changed','target','alternative')
    lib=await dataIn('Member and library')
    const edited=stamp(o1.models.find(m=>m.id==='transfer'))
    ok(tag+'edited copy: library stamp recomputed and differs from saved member',lib.available.find(m=>m.model==='transfer').stamp===edited&&edited!==lib.member.stamp,edited+' vs '+lib.member.stamp)
    const alt=await norm(replay)
    ok(tag+'alternative marked hypothetical, not observed',/Hypothetical · Edit transfer@1/.test(alt)&&!/Observed · local execution/.test(alt)&&/Recovery · conflict/.test(alt)&&/conflicts with the copy in this library/.test(alt))
    await field('Project action','back')
    await agree('changed','back','alternative+Product Back')
    await click('Compare inputs')
    ok(tag+'hop inside the alternative',await h1()==='Saved input')
    inner=await dataIn('Generated Project')
    const model=await dataIn('Generated Model')
    ok(tag+'inner project under alternative: match → input on runtime pin',inner.view.selection.item==='input'&&inner.trail.at(-1).selection.item==='match'&&
      model.revision===d.revision+'/changed/back'&&inner.members[0].revision===model.revision&&model.items.every(i=>i.basis==='assumed'))
    ok(tag+'no Web Storage write or entry through replay, alternative and hops',isDeepStrictEqual(await storage(),[0,0])&&(await p.evaluate(()=>window.reviewWrites)).length===0)

    // D. Return.
    await click('Back'); await click('Back'); await click('Back')
    const after=await place()
    ok(tag+'three Backs return to the pre-alternative visit (inspector text, question, map selection)',isDeepStrictEqual(after,before),await focus())
    await agree('original','target','after return')
    ok(tag+'library control back to Supplied',await p.getByLabel('Model library').inputValue()==='original'&&await p.getByLabel('Project action').inputValue()==='target')
    await p.keyboard.press('Alt+ArrowLeft')
    const edgeId=d.nodes['replay/update'].links.find(l=>l.label==='Check admission').id
    ok(tag+'Back to mechanism, focus on the link taken',isDeepStrictEqual(await place(),mechanism)&&await focus()==='link:'+edgeId,await focus())
    await click('Back')
    ok(tag+'Back to Returned state',isDeepStrictEqual(await place(),result))
    await click('Back')
    ok(tag+'Back to the decision',isDeepStrictEqual(await place(),decision))
    await click('Back')
    ok(tag+'Back to the starting Multiverse view, focus on the shortcut',isDeepStrictEqual(await place(),home)&&await focus()==='shortcut',await focus())

    // E. Recursion: inspect the trace, the lab reducer, then the reader's own visit.
    await click('Run project recovery')
    await click('See the outcome')
    await click('Inspect this trace')
    ok(tag+'Inspect the computation',await h1()==='Inspect the computation')
    inner=await dataIn('Generated Project')
    ok(tag+'inner project: result → reader',inner.view.selection.item==='reader'&&inner.trail.at(-1).selection.item==='result')
    code=await impl.locator('pre').textContent()
    ok(tag+'reader excerpt = adapter inspectTrace',code.includes('export function inspectTrace')&&code.includes(sha(text('build_tenants/main/studies/navigation-calculus-2/recovery.mjs'))))
    const reader=await place()
    await p.locator('.relation').filter({hasText:'Inspect the lab reducer'}).click()
    const labNode=await norm(p.locator('aside[aria-label=Inspector]'))
    ok(tag+'lab reducer page is authored self-description, no machine panel',await h1()==='Visit transition'&&/Formal · reader design/.test(labNode)&&await replay.count()===0)
    await click('Back')
    ok(tag+'Back to reader',isDeepStrictEqual(await place(),reader))
    await p.locator('button[data-focus=inspect]').click()
    const mirror=await norm(p.locator('.reflection'))
    ok(tag+'reader visit captured with computed context',['replay/reader','Follow result → reader','Trail 7 → 8','local/recovery-trace@'+d.revision+'/original/target','Supplied models'].every(x=>mirror.includes(x)),await h1())
    out.push('INFO '+tag+'captured-visit label: '+(await p.locator('.reflection .eyebrow').first().innerText()))
    ok(tag+'still no storage write before explicit save',(await p.evaluate(()=>window.reviewWrites)).length===0)
    await click('Back')
    ok(tag+'Back from the capture to reader',isDeepStrictEqual(await place(),reader))

    // F. Explicit save, reload, resume: recomputed, not stored.
    await click('Follow the decision')
    await field('Model library','missing')
    await click('Save place')
    const saved=await p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])))
    const keys=Object.keys(saved), bytes=keys.length?saved[keys[0]]:''
    ok(tag+'explicit save writes one private key holding addresses and settings only',keys.length===1&&!bytes.includes('Trail ')&&!bytes.includes('"trail"')&&!bytes.includes('unavailable')&&bytes.includes('"library":"missing"'),keys.join(',')+' · '+bytes.length+' bytes')
    await p.reload()
    await click('Places and dataset')
    await click('Resume saved place')
    ok(tag+'resume at the decision under Omit transfer',await h1()==='Can I reach the saved place?')
    await agree('missing','target','resumed')
    inner=await dataIn('Generated Project')
    ok(tag+'resumed arrival replays reader → decision in the inner project',inner.view.selection.item==='decision'&&inner.trail.at(-1).selection.item==='reader')
    await click('Back')
    await agree('original','target','Back after resume')
    ok(tag+'no network request, no page error',requests.length===0&&errors.length===0,[...requests,...errors].join(' | '))
    await ctx.close()
  }
}finally{await browser.close()}
console.log(out.join('\n'))
console.log('\n'+(failures?failures+' FAILED':'all checks passed'))
