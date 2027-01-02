/*
 From the main tenant with its installed Playwright, node_modules and dist/index.html:
   copy only make-fixtures.mjs and probe.mjs into a fresh /tmp directory
   node /tmp/.../make-fixtures.mjs
   node /tmp/.../probe.mjs
 This browser-only check uses the frozen file URL. No runtime imports from the
 product, no user profile, no prewritten browser state and no network service.
 Results are retained by the probe under observations-<unique>.
*/

import {realpathSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {sep} from 'node:path'
const here=dirname(fileURLToPath(import.meta.url))
if(![tmpdir(),'/tmp'].some(base=>{try{return realpathSync(here).startsWith(realpathSync(base)+sep)}catch{return false}}))
  throw new Error('Copy the generator and probe to a fresh temporary directory before running.')
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {join,dirname,resolve} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const dir=dirname(fileURLToPath(import.meta.url)), tenant=resolve(process.argv[2]||'.')
const {chromium}=await import(pathToFileURL(join(tenant,'node_modules/playwright/index.mjs')))
const digest=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
const build=join(tenant,'dist/index.html'),hash=digest(build),url=pathToFileURL(build).href+'#projects'
assert.equal(hash,'a545e504b6e3621cc6dd1d221bd6f76379e2636331daa22828ac6a92ae044e99')
const run=mkdtempSync(join(dir,'observations-'))
const projectPath=join(run,'observatory-project.json')
const report={hash,url,run,subject:'ca07ef92d546bf9c2c76353e531dc815828bdfb8',productTree:'60f21391b437ee2dc9b580d8f6af4fdb46ac2736',tenantTree:'3368a5846d2306487c0bdc84f601b311c61c326d',
  script:digest(fileURLToPath(import.meta.url)),generator:digest(join(dir,'make-fixtures.mjs')),advisory:[],inputs:{},requests:[],errors:[],downloads:[],events:[],failures:[]}
const profiles=[], write=()=>writeFileSync(join(run,'observations.json'),JSON.stringify(report,null,2)+'\n')
const inputs=['night','reordered','redirected','without-anchor','without-original','original','drifted','drifted-pack','paired','exchanged','three','rotated']
for(const name of inputs)report.inputs[name]=digest(join(dir,name+'.json'))
// Bind the original 10 fixtures to the prior blind test. All new variants are separately identified.
const previous={
  "night": "3282c01ee881d0d5b4736cd1ca4dbacb6733f021cc22eb8c13c341b3fa082e81",
  "reordered": "d79e7d81f3823c141fd8eb8b2a19a37c19f8b19937bb2258c881e8ed3aff28d2",
  "redirected": "2786636e1e79f2355609d24f2fbb67cf0e7928def2b24731962f9981fba155d9",
  "without-anchor": "2762b2102b7b0c580876d944cda1f62c2fb38e7635126624505fa065c8a7097b",
  "without-original": "4b43f666a734b4c887e9451b8303308490f439bbf89a50fb16a4de04e41051de",
  "original": "7d8630a26e3d74608582816b982d260f4ec587c2c8a72a004b4ed07c94ef2173",
  "drifted": "400c42e49a9e542e97e522c4cc0eeb6b2cf9bbf42f9cd680b4ce00aaab462e60",
  "drifted-pack": "2a69d9ba1e40ebd5e480ee15b9b8241d66326be2309f715e26d4bfb0224ddf61",
  "paired": "e7ff1fe0966c285eb5d42fe3df648886b37056370b222681a37940d73bc8b168",
  "exchanged": "1409b504646eb36b549f498531ce98f952ff872588b80c44f9a7c39b13bfbe80"
}
for(const [name,value] of Object.entries(previous))assert.equal(report.inputs[name],value,'original fixture changed: '+name)
let context,p,profile,which,keyboard,trail,expectedEvidence,expectedListEvidence
const listPath=join(run,'list-project.json')
const storageLog=[]
report.storageLog=storageLog
const event=(type,details={})=>report.events.push({which,type,...details})
const check=(value,name,details={})=>{event(name,{pass:!!value,...details});if(!value){console.error('FAILED',name,details);report.failures.push({which,name,...details})}}
const same=(a,b)=>{try{assert.deepStrictEqual(a,b);return true}catch{return false}}
const btn=(name,loc=p)=>loc.getByRole('button',{name,exact:typeof name==='string'})
const ins=()=>p.getByRole('region',{name:'Inspector'})
const sleepFrame=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
async function press(loc,key='Enter'){
  await loc.waitFor({state:'visible'})
  if(keyboard){
    for(let i=0;i<100;i++){
      if(await loc.evaluate(x=>x===document.activeElement))break
      await p.keyboard.press('Tab')
    }
    assert(await loc.evaluate(x=>x===document.activeElement),'not reachable by Tab: '+await loc.innerText())
  }else await loc.focus()
  await p.keyboard.press(key)
}
async function start(label,reuse=false,narrow=false){
  if(context)await context.close()
  which=label;keyboard=narrow;trail=[]
  if(!reuse){profile=mkdtempSync(join(run,'profile-'));profiles.push(profile)}
  context=await chromium.launchPersistentContext(profile,{headless:true,viewport:{width:narrow?490:1360,height:890},
    acceptDownloads:true,serviceWorkers:'block',downloadsPath:run,args:['--disable-background-networking']})
  context.setDefaultTimeout(12000)
  await context.route(/^(https?|wss?):/,r=>{report.requests.push({which,url:r.request().url()});return r.abort()})
  p=context.pages()[0]||await context.newPage()
  p.on('pageerror',err=>{report.errors.push({which,err:String(err)})})
  p.on('download',d=>report.downloads.push({which,name:d.suggestedFilename()}))
  const channel=await context.newCDPSession(p)
  for(const action of ['Added','Removed','Updated','sCleared']){
    const signal=action==='sCleared'?'domStorageItemsCleared':'domStorageItem'+action
    channel.on('DOMStorage.'+signal,e=>storageLog.push({which,signal,key:e.key,local:e.storageId.isLocalStorage}))
  }
  await channel.send('DOMStorage.enable')
  await p.goto(url)
  await btn('Import JSON').waitFor()
  await p.locator('.pv-catalogue article').first().waitFor()
  report.browser=await p.evaluate(()=>navigator.userAgent)
  console.log(label)
}
async function supply(file,expected,where=p){
 const l=btn('Import JSON',where)
 const [chooser]=await Promise.all([p.waitForEvent('filechooser'),press(l)])
 await chooser.setFiles(file.endsWith('.json')?file:join(dir,file+'.json'))
 await p.getByText(expected).first().waitFor({state:'attached'})
 await sleepFrame()
 event('Imported or refused',{file,expected:String(expected)})
}
async function save(){
 await p.keyboard.press('Control+s')
 await p.getByText('Saved',{exact:true}).first().waitFor()
 await sleepFrame()
}
async function open(){
 await press(btn(/^Open Star archive · /))
 await sleepFrame()
}
async function exportProject(destination=projectPath){
 await press(btn('Files'))
 const [download]=await Promise.all([p.waitForEvent('download'),press(btn('Export project'))])
 await download.saveAs(destination)
 await p.keyboard.press('Escape')
 await sleepFrame()
 return JSON.parse(readFileSync(destination))
}
async function construct(fixture,empty=false){
 await supply(fixture,/Model revisions imported/)
 await p.getByLabel('Project name').fill('Star archive')
 await press(btn('Create project'))
 if(empty){
   await save()
   await press(btn('Projects'))
   await open()
   check(await p.getByText('Choose your first models').isVisible(),'empty save and re-open')
 }
 for(const pair of [/chronicle · Rev N17/,/prism · Rev P5/,/lamp · Rev L3/])
    await press(p.getByRole('checkbox',{name:pair}),'Space')
 await press(btn('Add 3 models'))
 await save()
 check((await ins().innerText()).includes('Project overview'),'add and save pins')
}
async function search(q){
 await p.keyboard.press('Control+k')
 await p.keyboard.press('Escape')
 await p.keyboard.insertText(q)
 assert.equal(await p.getByRole('searchbox').inputValue(),q)
 await sleepFrame()
 return p.getByRole('region',{name:'Search results'})
}
async function snapshot(){
 await sleepFrame()
 return await p.evaluate(()=>{
  const el=selector=>document.querySelector(selector)
  const text=selector=>el(selector)?.innerText?.trim()??null
  return {name:text('header h1'),subject:text('.pv-inspector .pv-subject'),title:text('.pv-inspector h2'),
    item:text('.pv-inspector .pv-item-bar > span'),identity:text('.pv-about > span'),
    focus:document.activeElement?.dataset?.place??null, query:el('input[type=search]')?.value,
    trail:text('[aria-label="Show trail"]'),kept:[...document.querySelectorAll('.pv-kept button[title]')].map(b=>b.ariaLabel),
    layer:el('button[aria-pressed=true][aria-label="List"]')?'list':'map',
    pan:el('#project-map')?.style.backgroundPosition??null,zoom:text('.pv-zoom span'),
    scroll:el('#project-list')?.scrollTop??null}
 })
}
async function visit(locator,item,record=true){
 if(keyboard){
   for(let i=0;i<100;i++){
     if(await locator.evaluate(x=>x===document.activeElement))break
     await p.keyboard.press('Tab')
   }
   assert(await locator.evaluate(x=>x===document.activeElement),'control not keyboard reachable')
 }else await locator.focus()
 if(record)trail.push(await snapshot())
 await p.keyboard.press('Enter')
 const actual=await snapshot()
 check(item===null?!actual.item:actual.item?.endsWith(' · '+item),'visit '+item,{actual})
 return actual
}
const edge=(name,id)=>visit(btn(name,ins()),id)
async function back(){
 const expected=trail.pop()
 await press(btn('Back'))
 const actual=await snapshot()
 check(same(expected,actual),'Back '+(expected?.title??''),{expected,actual})
}
async function readLamp(west=false){
 const text=await ins().innerText()
 check(text.includes(west?'Western reference line 493.7':'Eastern reference line 508.1')&&text.includes('lamp · Rev L3')
  &&text.includes(west?'arc-11':'arc-62')&&text.includes('Bench crew'),'exact lamp source and identity',{text})
}
async function full(narrow){
 await construct('night',true)
 if(narrow)await press(btn('List'))
 else{
  await press(btn('Zoom in'))
  await press(p.getByRole('region',{name:'Project map'}),'ArrowRight')
 }
 const surface=p.getByRole('region',{name:narrow?'Project list':'Project map'})
 await visit(btn(/Observing night/,surface),null)
 await visit(btn(/Night escrow/,surface),'embargo')
 await press(btn('Keep',ins()))
 const kept=await snapshot()
 // "Keep" is project membership across visits. A Back operation cannot undo it.
 for(const visit of trail)visit.kept=[...kept.kept]
 check(kept.kept.length===1&&kept.kept[0].includes('embargo'),'retained obligation',{kept})
 const duplicates=await search('Arc')
 for(const id of ['arc-11','arc-62'])
   check(await btn(new RegExp(id),duplicates).count()===1,'identifiable duplicate '+id)
 await visit(btn(/arc-11/,duplicates),'arc-11')
 await readLamp(true)
 await back()
 const known=await search('Night escrow')
 await visit(btn(/Night escrow/,known),'embargo')
 await edge(/governs handover/,'handover')
 await edge(/requires review by/,'human')
 check((await ins().innerText()).includes('The curator alone can sign.')&&(await ins().innerText()).toLowerCase().includes('unknown'),'human authority and unknown')
 await edge(/consults console/,'job')
 await edge(/displays census/,'n')
 await edge(/counts raw photons/,'raw')
 await edge(/verified against/,'record')
 check((await ins().innerText()).includes('CCD file 08'),'supporting evidence')
 await back()
 await back()
 await back()
 await edge(/displays reduction/,'wave')
 await edge(/fits raw photons/,'raw')
 await back()
 await edge(/uses reference/,'arc-62')
 await readLamp()
 if(!narrow){
   await press(btn('Zoom in'))
   await press(p.getByRole('region',{name:'Project map'}),'ArrowDown')
 }
 await press(btn(/^Evidence · 1$/,ins()))
 const saved=await snapshot()
 check(saved.focus==='evidence','focused at evidence',{saved})
 await save()
 const path=[...trail]
 if(narrow){
  expectedListEvidence=saved
  const exported=await exportProject(listPath)
  check(exported.view.focus==='evidence'&&exported.view.layer==='list','narrow saved at evidence')
 }else{
  expectedEvidence=saved
  const exported=await exportProject()
  check(exported.view.selection.item==='arc-62'&&exported.view.focus==='evidence'&&exported.trail.length===path.length&&exported.members.length===3&&exported.kept[0].item==='embargo','export at evidence',{file:projectPath})
 }
 await start(which+'-new-browser',true,narrow)
 await open()
 const restarted=await snapshot()
 check(same(saved,restarted),'fresh browser matched saved position and focus',{saved,restarted})
 await readLamp()
 trail=path
 while(trail.length)await back()
}
async function chooseSearch(term,id){
 const hits=await search(term)
 return visit(btn(new RegExp(' · '+id+'$'),hits),id)
}
async function branch(missing=false,west=false){
 await chooseSearch('Line fit','wave')
 const text=await ins().innerText()
 if(missing){
   check(text.includes('Conclusion withheld')&&text.includes('lacks required input anchor')&&!text.includes('0.017'),'missing named input withheld',{text})
   const hits=await search('0.017')
   check((await hits.innerText()).includes('No matches'),'unsupported summary absent from search')
 }else{
   check(text.includes('Blue solution fit residual 0.017')&&!text.includes('Conclusion withheld'),'complete dependency supports wave',{text})
   await edge(/uses reference/,west?'arc-11':'arc-62')
   await readLamp(west)
   await back()
 }
 await chooseSearch('Frame tally','n')
 const countText=await ins().innerText()
 check(countText.includes('One admissible exposure.')&&!countText.includes('Missing support'),'independent tally readable',{countText})
 await edge(/counts raw photons/,'raw')
}
async function transfer(fixture,file=projectPath){
 await supply(fixture,/Model revisions imported/)
 await supply(file,/Saved in this browser/)
 await open()
}
async function immediateRecovery(expected=expectedEvidence){
  await supply('original',/Model revisions imported/,ins())
  await readLamp()
  const restored=await snapshot()
  const focusInfo=await p.evaluate(()=>({tag:document.activeElement.tagName, dataPlace:document.activeElement.dataset.place, alert:document.querySelector('[role=alert]')?.innerText??null}))
  check(same(expected,restored)&&focusInfo.tag==='H3'&&focusInfo.dataPlace==='evidence'&&!focusInfo.alert,
    'exact saved path and evidence focus immediately after import',{expected,restored,focusInfo})
}
async function stored(){
 return p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).sort(([a],[b])=>a.localeCompare(b))))
}
async function savedProjection(){
 const rows=Object.values(await stored()).flatMap(raw=>{try{return [JSON.parse(raw)]}catch{return []}})
 return rows.find(o=>o?.format==='multiverse.project/1')
}
async function restartGuard(narrow){
 const expected=narrow?expectedListEvidence:expectedEvidence
 const file=narrow?listPath:projectPath
 const original=JSON.parse(readFileSync(file))
 const caption=narrow?'guarded-list':'guarded-map'
 await start(caption,false,narrow)
 await transfer('without-original',file)
 const before=await snapshot()
 const unavailable=await ins().innerText()
 check(unavailable.includes('lamp · Rev L3 is unavailable')&&!unavailable.includes('Substitute beam'),'original is unavailable without substitution',{unavailable,before})
 await save()
 check(same(original,await savedProjection()),'save retains the entire blocked project and evidence focus')
 await start(caption+'-blocked-restart',true,narrow)
 await open()
 check(same(before,await snapshot())&&same(original,await savedProjection()),'blocked restart retains exact position and project')
 await immediateRecovery(expected)
 await save()
 check(same(original,await savedProjection()),'save after reimport preserves the original evidence point')
 await start(caption+'-recovered-restart',true,narrow)
 await open()
 const recovered=await snapshot()
 check(same(expected,recovered),'second restart has exact restored view',{expected,recovered})
 await readLamp()
 await press(btn('Back'))
 const v=await snapshot()
 check(v.item==='Computation · wave'&&v.identity==='prism · Rev P5'&&v.focus===original.trail.at(-1).focus&&(await ins().innerText()).includes('Blue solution fit residual 0.017.'),'correct predecessor and support after recovered restart',{v})
}
async function refusal(file,expected,where){
 const before=await stored(),count=storageLog.length
 await supply(file,expected,where)
 const alert=await p.getByRole('alert').innerText()
 check(same(before,await stored())&&count===storageLog.length&&expected.test(alert),'refusal without storage mutation',{alert,delta:storageLog.length-count})
}
async function blocked(){
 const text=await ins().innerText()
 check(text.includes('Location unavailable')&&text.includes('lamp · Rev L3')&&!text.includes('Substitute beam'),'missing saved source named without substitution',{text})
 await press(btn('Back'))
 const wave=await ins().innerText()
 check(wave.includes('Conclusion withheld')&&wave.includes('lamp · Rev L3')&&!wave.includes('0.017'),'dependent blocked',{wave})
 await chooseSearch('Frame tally','n')
 check((await ins().innerText()).includes('One admissible exposure.'),'unrelated branch available')
 await p.reload()
 await open()
}
async function scenario(label,fn){
 try{await fn()}
 catch(e){
  const detail={which:label,name:'probe interrupted',error:String(e.stack),body:await p?.locator('body').innerText({timeout:750}).catch(()=>null)}
  report.failures.push(detail)
  console.error(detail)
 }finally{write()}
}
try{
 await scenario('Map',async()=>{await start('Map');await full(false)})
 await scenario('Narrow',async()=>{await start('Narrow',false,true);await full(true)})
 await scenario('Reordered',async()=>{
  await start('Reordered')
  await transfer('reordered')
  await readLamp()
  await branch()
 })
 await scenario('Redirected',async()=>{
  await start('Redirected')
  await construct('redirected')
  await branch(false,true)
 })
 await scenario('Missing mapping',async()=>{
  await start('Missing mapping')
  await construct('without-anchor')
  await branch(true)
 })
 await scenario('Missing pin',async()=>{
  await start('Missing pin')
  await transfer('without-original')
  await blocked()
  await refusal('drifted',/lamp · Rev L3 differs from the saved project/,ins())
  await immediateRecovery()
  await p.reload()
  await open()
  const recovered=await snapshot()
  check(recovered.focus==='evidence'&&recovered.kept[0].includes('embargo'),'recovered focus and kept item after reopen',{recovered})
  await readLamp()
  await press(btn('Back'))
  check((await ins().innerText()).includes('Blue solution fit residual 0.017.'),'restored dependent result')
 })
 await scenario('Direct restore',async()=>{
  await start('Direct restore')
  await transfer('without-original')
  await immediateRecovery()
 })
 await scenario('Direct keyboard restore',async()=>{
  await start('Direct keyboard restore',false,true)
  await transfer('without-original')
  await immediateRecovery()
 })
 await scenario('Blocked restart on map',()=>restartGuard(false))
 await scenario('Blocked restart on list',()=>restartGuard(true))
 await scenario('Drifted source',async()=>{
  await start('Drifted source')
  await transfer('drifted-pack')
  await blocked()
  const hint=await ins().innerText()
  check(hint.includes('Files → Export project')&&hint.includes('clean browser profile')&&hint.includes('exact source models')&&await btn('Import JSON',ins()).count()===0,'blocked inspector gives actionable clean-profile guidance',{hint})
  await press(btn('Files'))
  await refusal('original',/lamp · Rev L3 conflicts with the copy in this library/,p.getByRole('dialog'))
  check((await p.getByRole('alert').innerText()).includes('clean browser profile'),'conflict explains a separate profile')
  await p.keyboard.press('Escape')
  await sleepFrame()
  const conflictPath=join(run,'conflict-project.json')
  const exported=await exportProject(conflictPath)
  check(same(exported,JSON.parse(readFileSync(projectPath))),'conflicted export retains exact original pin and visit')
  await start('Clean profile from conflict')
  check(!Object.keys(await stored()).some(k=>k.includes('lamp')),'new profile starts without the occupied source')
  await transfer('night',conflictPath)
  await readLamp()
  check(same(expectedEvidence,await snapshot()),'following clean-profile guidance restores evidence focus and exact path')
  await press(btn('Back'))
  check((await ins().innerText()).includes('Blue solution fit residual 0.017.'),'clean copy supports the original conclusion')
 })
 // Compare assignments against independent expected values, not an app decoder.
 const assignments={
   paired:{anchor:'arc-62',check:'arc-11'},
   exchanged:{anchor:'arc-11',check:'arc-62'},
   three:{'port-L':'arc-62','port-R':'arc-08','port-Z':'arc-11'},
   rotated:{'port-L':'arc-11','port-R':'arc-62','port-Z':'arc-08'}
 }
 for(const [variant,roles] of Object.entries(assignments))await scenario(variant,async()=>{
   await start(variant)
   await construct(variant)
   await chooseSearch('Line fit','wave')
   for(const layer of ['Map','List']){
     await press(btn(layer))
     await sleepFrame()
     const map=p.getByRole('region',{name:'Project map'})
     const inspectorText=await ins().innerText()
     const inspectorA11y=await ins().ariaSnapshot()
     const mapA11y=layer==='Map'?await map.ariaSnapshot():null
     event('assignment view',{layer,roles,inspectorText,inspectorA11y,mapA11y})
     if(layer==='Map'){
       const collisions=await map.locator('[role=group]').evaluateAll(elements=>{
         const pairs=[]
         for(const [i,left] of elements.entries())for(const right of elements.slice(i+1)){
           const a=left.getBoundingClientRect(),b=right.getBoundingClientRect()
           const width=Math.min(a.right,b.right)-Math.max(a.left,b.left)
           const height=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)
           if(width<=0||height<=0)continue
           const clips=[]
           const walker=document.createTreeWalker(left,NodeFilter.SHOW_TEXT)
           while(walker.nextNode()){
             const text=walker.currentNode
             const range=document.createRange()
             for(let j=0;j<text.length;j++){
               range.setStart(text,j);range.setEnd(text,j+1)
               const r=range.getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2
               if(x>b.left&&x<b.right&&y>b.top&&y<b.bottom&&text.data[j].trim())clips.push({text:text.data,index:j,character:text.data[j]})
             }
           }
           pairs.push({left:left.ariaLabel,right:right.ariaLabel,width,height,clips})
         }
         return pairs
       })
       if(collisions.length)report.advisory.push({which,issue:'map input label boxes overlap at 1360 x 890',collisions})
     }
     await p.screenshot({path:join(run,variant+'-'+layer+'.png'),fullPage:true})
     check((await btn(/uses reference/,ins()).count())===Object.keys(roles).length,'all reference connections present in '+layer)
     for(const [role,id] of Object.entries(roles)){
       const edge=btn(new RegExp('Input '+role+' from '+id+' .*uses reference'),ins())
       const title='Input '+role+' from '+id
       const edgeText=await edge.count()===1?await edge.innerText():''
       check(edgeText.includes(title)&&inspectorA11y.includes(title)&&await edge.isVisible(),'Inspector '+layer+': visible and accessible '+role+' -> '+id,{edgeText})
       if(layer==='Map'){
         const group=map.getByRole('group',{name:'Input '+role+' · wave uses reference lamp · Rev L3 · '+id,exact:true})
         const mapText=await group.count()===1?await group.innerText():''
         check(mapText.includes('Input '+role)&&mapText.includes(id)&&mapA11y.includes('Input '+role+' · wave uses reference lamp · Rev L3 · '+id)&&await group.isVisible(),'Map shows assigned role and target '+role+' -> '+id,{mapText})
       }
       if(await edge.count()===1){
         await visit(edge,id)
         const text=await ins().innerText()
         const evidence={'arc-11':'Western reference line 493.7','arc-62':'Eastern reference line 508.1','arc-08':'Zenith reference line 433.8'}[id]
         check(text.includes(evidence)&&text.includes('lamp · Rev L3')&&text.includes('Observation · '+id),'correct supplier source for '+role,{id,evidence})
         await back()
       }
     }
   }
 })
 check(storageLog.some(r=>r.local&&r.signal==='domStorageItemAdded'),'storage observer witnessed successful writes')
}finally{
 if(context)await context.close()
 for(const folder of profiles)rmSync(folder,{recursive:true,force:true})
 check(!report.errors.length&&!report.requests.length,'no unhandled page errors or attempted external requests')
 check(digest(build)===hash,'unchanged artifact')
 write()
 console.log(JSON.stringify({run,checks:report.events.filter(e=>'pass' in e).length,failures:report.failures.length,mapOverlapCases:report.advisory.length,errors:report.errors,requests:report.requests,downloads:report.downloads}))
 if(report.failures.length)process.exitCode=1
}
