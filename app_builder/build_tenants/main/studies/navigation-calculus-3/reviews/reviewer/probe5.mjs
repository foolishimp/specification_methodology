// Reviewer recheck probe for F1-F3 on the repaired frozen page (read-only on the candidate).
import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {atlas} from '../studies/navigation-calculus-3/geometry.mjs'
const dist=fileURLToPath(new URL('../dist/multiverse-lab/navigation-calculus-3/',import.meta.url))
console.log('html sha256',createHash('sha256').update(await readFile(dist+'index.html')).digest('hex'))
const d=JSON.parse(await readFile(dist+'dataset.json','utf8'))
const world=atlas(d)
const url=pathToFileURL(dist+'index.html').href
const KEY='multiverse.navigation.study3.canvas.private',SCROLL='multiverse.navigation.study3.scroll'
const r3=x=>Math.round(x*1000)/1000
const out=(k,v)=>console.log(k+': '+JSON.stringify(v))
const b=await chromium.launch()
try{
  const ctx=await b.newContext({offline:true,viewport:{width:1440,height:900}})
  const page=await ctx.newPage()
  page.setDefaultTimeout(4000)
  const issues=[]
  page.on('pageerror',e=>issues.push('pageerror '+e.message))
  page.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('data:'))issues.push('request '+r.url())})
  const sky=page.locator('.sky')
  const raf=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const settle=async()=>{await raf();await page.waitForFunction(()=>document.querySelector('.sky')?.dataset.moving==='no');await raf()}
  const cam=async()=>(await sky.getAttribute('data-camera')).split(',').map(Number)
  const surface=()=>sky.getAttribute('data-surface')
  const selected=()=>page.evaluate(()=>document.querySelector('.sky button.selected')?.dataset.pick??null)
  const active=()=>page.evaluate(()=>{const a=document.activeElement;return a?.dataset?.focus||a?.getAttribute?.('aria-label')||a?.tagName})
  const h1=()=>page.locator('h1').innerText()
  const fresh=async()=>{await page.goto(url);await page.evaluate(()=>document.fonts.ready);await settle()}
  const pinch=async dy=>{await page.keyboard.down('Control');await page.mouse.wheel(0,dy);await page.keyboard.up('Control');await raf()}
  const saved=async()=>{await page.getByRole('button',{name:'Save place',exact:true}).click();return page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY)}
  const back=async()=>{await page.locator('nav').getByRole('button',{name:'Back',exact:true}).click();await settle()}
  const frameOf=p=>world.frames.get(JSON.stringify(p))
  const section=async(name,fn)=>{try{await fn()}catch(e){out(name+' ERROR',String(e.message).split('\n')[0])}}
  await fresh()
  const R=await sky.boundingBox(),mid={x:R.x+R.width/2,y:R.y+R.height/2}
  const pan=async(dx,dy,n=40)=>{for(let i=0;i<n;i++){await page.mouse.wheel(dx/n,dy/n);await raf()}}
  const centreOf=async sel=>{const q=await page.locator(sel).first().boundingBox();return {x:Math.round(q.x+q.width/2),y:Math.round(q.y+q.height/2)}}

  await section('F1',async()=>{
    const res={}
    // a) click place, pinch through boundary, keys continue
    await fresh()
    await sky.locator('button[data-pick="trade"]').click();await settle()
    const p=await centreOf('.sky button[data-pick="trade"]')
    await page.mouse.move(p.x,p.y)
    const before=await active()
    for(let i=0;i<40&&(await surface())==='atlas';i++)await pinch(-9)
    await settle()
    const a=await cam();await page.keyboard.press('ArrowRight');await settle();const c=await cam()
    await page.keyboard.press('Equal');await settle();const e=await cam()
    res.pinch={before,surface:await surface(),active:await active(),arrowPx:r3((c[0]-a[0])*a[2]),plus:r3(e[2]/c[2])}
    // b) click place then left-drag pan until it clips off-screen (no route change)
    await fresh()
    await sky.locator('button[data-pick="harbour"]').click();await settle()
    for(let i=0;i<4;i++){await page.mouse.move(mid.x+200,mid.y-100);await page.mouse.down();await page.mouse.move(mid.x-250,mid.y+180,{steps:6});await page.mouse.up();await raf()}
    await settle()
    const a2=await cam();await page.keyboard.press('ArrowLeft');await settle();const c2=await cam()
    res.dragClip={surface:await surface(),active:await active(),harbourButton:await page.locator('.sky button[data-pick="harbour"]').count(),arrowPx:r3((c2[0]-a2[0])*a2[2])}
    // c) focus held elsewhere must not be taken: Overlay select focused, wheel crossing on the map
    await fresh()
    await page.getByLabel('Overlay').focus()
    const p3=await centreOf('.sky button[data-pick="harbour"]')
    await page.mouse.move(p3.x,p3.y)
    for(let i=0;i<40&&(await surface())==='atlas';i++)await pinch(-9)
    await settle()
    res.elsewhere={surface:await surface(),active:await active()}
    // d) search dialog open: typing unaffected after a prior crossing
    await fresh()
    await sky.locator('button[data-pick="harbour"]').click();await settle()
    await page.mouse.move(p3.x,p3.y)
    for(let i=0;i<40&&(await surface())==='atlas';i++)await pinch(-9)
    await settle()
    await page.keyboard.press('Alt+ArrowLeft');await settle()
    res.backAfter={surface:await surface(),selected:await selected(),active:await active(),camHome:(await cam()).map(r3)}
    // e) Tab order still reaches map then leaves
    await sky.focus();await page.keyboard.press('Tab');res.tabFromMap=await active()
    out('F1',res)
  })

  await section('F2',async()=>{
    const res={}
    await fresh()
    res.initial=await page.getByLabel('Scroll input').inputValue()
    await page.getByLabel('Scroll input').selectOption('mouse')
    // fine notches to entry at an off-centre integer pointer, with anchor check
    const f=frameOf(['trade']),c0=await cam()
    const P={x:Math.round(mid.x+(f.x-c0[0])*c0[2])+5,y:Math.round(mid.y+(f.y-c0[1])*c0[2])-3}
    const A={x:c0[0]+(P.x-mid.x)/c0[2],y:c0[1]+(P.y-mid.y)/c0[2]}
    await page.mouse.move(P.x,P.y)
    let n=0,drift=0,first=null
    for(;n<60&&(await surface())==='atlas';n++){
      await page.mouse.wheel(0,-4.000244140625);await settle()
      const c=await cam();first??=c[2]/c0[2]
      drift=Math.max(drift,Math.hypot(mid.x+(A.x-c[0])*c[2]-P.x,mid.y+(A.y-c[1])*c[2]-P.y))
    }
    res.mouseFine={perNotch:r3(first),notchesToEnter:n,surface:await surface(),maxAnchorPx:r3(drift)}
    await page.waitForTimeout(800)
    for(let i=0;i<n;i++){await page.mouse.wheel(0,4.000244140625);await settle()}
    const cr=await cam()
    res.mouseFineReverse={surface:await surface(),kRatio:r3(cr[2]/c0[2]),offPx:[r3((cr[0]-c0[0])*c0[2]),r3((cr[1]-c0[1])*c0[2])]}
    // gain curve samples in Mouse mode (single events from home)
    const curve={}
    for(const dy of [0.5,1,4,12,37.5,60,99,100,120,200]){
      await fresh();await page.mouse.move(P.x,P.y)
      const a=await cam();await page.mouse.wheel(0,-dy);await settle();curve[dy]=r3((await cam())[2]/a[2])
    }
    res.mouseCurve=curve
    res.afterReloadMouse=await page.getByLabel('Scroll input').inputValue()
    await page.getByRole('button',{name:'List',exact:true}).click()
    await page.getByRole('button',{name:'Map',exact:true}).click();await settle()
    res.afterListMap=await page.getByLabel('Scroll input').inputValue()
    // pinch and horizontal/shift pan still available in Mouse mode
    let a=await cam();await pinch(-10);await settle();let c=await cam();res.mousePinch=r3(c[2]/a[2])
    a=c;await page.mouse.wheel(30,0);await settle();c=await cam();res.mouseHorizontalPanPx=r3((c[0]-a[0])*a[2])
    // Trackpad: coarse vertical 120 pans, persists; Auto unchanged
    await page.getByLabel('Scroll input').selectOption('trackpad')
    a=await cam();await page.mouse.wheel(0,120);await settle();c=await cam();res.trackpad120={panPx:r3((c[1]-a[1])*a[2]),k:r3(c[2]/a[2])}
    await page.reload();await settle();res.afterReloadTrackpad=await page.getByLabel('Scroll input').inputValue()
    await page.getByLabel('Scroll input').selectOption('auto')
    await page.mouse.move(P.x,P.y)
    a=await cam();await page.mouse.wheel(0,-4.000244140625);await settle();c=await cam();res.autoFine={panPx:r3((c[1]-a[1])*a[2]),k:r3(c[2]/a[2])}
    a=c;await page.waitForTimeout(800);await page.mouse.wheel(0,-120);await settle();c=await cam();res.auto120=r3(c[2]/a[2])
    // storage separation and invalid stored value
    await page.getByLabel('Scroll input').selectOption('mouse')
    const s=await saved()
    res.storage={scrollKey:await page.evaluate(k=>localStorage.getItem(k),SCROLL),savedPlaceKeys:Object.keys(s).sort(),visitKeys:Object.keys(s.visit).sort().join()}
    await page.evaluate(k=>localStorage.setItem(k,'<script>'),SCROLL)
    await page.reload();await settle();res.invalidStored=await page.getByLabel('Scroll input').inputValue()
    await page.evaluate(k=>localStorage.removeItem(k),SCROLL)
    out('F2',res)
  })

  await section('F3',async()=>{
    const res={}
    await fresh()
    // roam: select in terminal, pan to audit, select there, pan back, pan again
    await sky.locator('button[data-pick="harbour"]').press('Enter');await settle()
    await sky.locator('button[data-pick="terminal"]').press('Enter');await settle()
    const fT=frameOf(['harbour','terminal']),fA=frameOf(['harbour','audit'])
    const tPick=fT.sites.find(s=>s.id!=='gate')?.id, aPick=fA.sites.find(s=>s.id!=='gate')?.id
    await sky.locator('button[data-frame="terminal"][data-pick="gate"]').click();await settle()
    const tHead=await h1(),c0=await cam()
    const dx=(fA.x-fT.x)*c0[2],dy=(fA.y-fT.y)*c0[2]
    await page.mouse.move(mid.x,mid.y)
    await pan(dx,dy);await settle()
    res.firstArrival={surface:await surface(),selected:await selected(),head:await h1()}
    await sky.locator('button[data-frame="audit"][data-pick="'+aPick+'"]').click();await settle()
    const aHead=await h1()
    await page.mouse.move(mid.x,mid.y);await page.waitForTimeout(800)
    await pan(-dx,-dy);await settle()
    const c1=await cam()
    res.returnToTerminal={surface:await surface(),selected:await selected(),headSame:(await h1())===tHead,camErr:c1.map((x,i)=>r3(x-c0[i]))}
    await page.waitForTimeout(800)
    await pan(dx,dy);await settle()
    res.returnToAudit={surface:await surface(),selected:await selected(),expected:aPick,headSame:(await h1())===aHead}
    // alias: same placement id 'gate' on two routes stayed separate (terminal kept gate, audit kept its own)
    // deliberate null: clear in audit, leave, return
    await page.keyboard.press('Escape');await settle()
    await page.waitForTimeout(800);await pan(-dx,-dy);await settle()
    await page.waitForTimeout(800);await pan(dx,dy);await settle()
    res.nullRecall={surface:await surface(),selected:await selected()}
    // ascent: zoom out from audit selects the child left; zoom back in recalls
    await sky.locator('button[data-frame="audit"][data-pick="'+aPick+'"]').click();await settle()
    await page.mouse.move(mid.x,mid.y);await page.waitForTimeout(800)
    for(let i=0;i<40&&(await surface())==='audit';i++)await pinch(9)
    await settle()
    res.ascent={surface:await surface(),selected:await selected()}
    await page.waitForTimeout(800)
    for(let i=0;i<40&&(await surface())==='harbour';i++)await pinch(-9)
    await settle()
    res.reenter={surface:await surface(),selected:await selected()}
    // history and saved shape; Back still exact
    const s=await saved()
    res.saved={keys:Object.keys(s).sort(),backs:s.back.map(v=>v.surface+':'+v.pick),cases:s.visit.cases,positions:s.positions}
    await back();res.back1={surface:await surface(),selected:await selected()}
    // explicit Enter from elsewhere overrides memory; reload forgets
    await page.reload();await settle()
    await sky.locator('button[data-pick="harbour"]').press('Enter');await settle()
    await sky.locator('button[data-pick="terminal"]').press('Enter');await settle()
    res.afterReload={surface:await surface(),selected:await selected()}
    // Resume a saved place then roam: memory from before resume must not break arrival
    await page.getByRole('button',{name:'Places and dataset',exact:true}).click()
    await page.getByRole('button',{name:'Resume saved place',exact:true}).click();await settle()
    res.resumed={surface:await surface(),selected:await selected(),notice:await page.evaluate(()=>document.querySelector('[role=status]')?.innerText??'')}
    out('F3',res)
  })
  out('issues',issues)
  await ctx.close()
}finally{await b.close()}
