// Reviewer probe (read-only on the candidate). Exercises the frozen offline page.
import {chromium,webkit} from 'playwright'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {atlas,pathKey} from '../studies/navigation-calculus-3/geometry.mjs'

const dist=fileURLToPath(new URL('../dist/multiverse-lab/navigation-calculus-3/',import.meta.url))
const html=await readFile(dist+'index.html')
console.log('html sha256',createHash('sha256').update(html).digest('hex'))
const d=JSON.parse(await readFile(dist+'dataset.json','utf8'))
const world=atlas(d)
const url=pathToFileURL(dist+'index.html').href
const KEY='multiverse.navigation.study3.canvas.private'
const out=(k,v)=>console.log(k+': '+(typeof v==='string'?v:JSON.stringify(v)))
const r3=x=>Math.round(x*1000)/1000

async function run(browser,label){
  const ctx=await browser.newContext({offline:true,viewport:{width:1440,height:900}})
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
  const selected=async()=>await page.evaluate(()=>document.querySelector('.sky button.selected')?.dataset.pick??null)
  const rect=async()=>await sky.evaluate(el=>{const r=el.getBoundingClientRect();return {l:r.left,t:r.top,w:r.width,h:r.height}})
  const saved=async()=>{
    await page.locator('nav, header, body').first().waitFor()
    await page.getByRole('button',{name:'Save place',exact:true}).click()
    return await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY)
  }
  const back=async()=>{await page.locator('nav').getByRole('button',{name:'Back',exact:true}).click();await settle()}
  const fresh=async()=>{await page.goto(url);await page.evaluate(()=>document.fonts.ready);await settle()}
  const box=async sel=>await page.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2,w:b.width,h:b.height}},sel)
  const pinch=async dy=>{await page.keyboard.down('Control');await page.mouse.wheel(0,dy);await page.keyboard.up('Control');await raf()}
  const section=async(name,fn)=>{try{await fn()}catch(e){out(label+' '+name+' ERROR',String(e.message).split('\n')[0])}}
  const frameOf=picks=>world.frames.get(JSON.stringify(picks))

  await fresh()
  const R=await rect(), mid={x:R.l+R.w/2,y:R.t+R.h/2}
  const home=await cam()
  out(label+' home',{cam:home.map(r3),surface:await surface(),selected:await selected(),sky:R})
  const worlds=await page.evaluate(()=>[...document.querySelectorAll('.sky button.site')].map(b=>[b.dataset.pick,b.getAttribute('aria-label')]))
  out(label+' worlds',worlds)

  // B. Device-like wheel values in Auto
  await section('B',async()=>{
    await page.mouse.move(mid.x+200,mid.y-120)
    const res={}
    for(const [name,dx,dy,ctrl] of [['macMouseNotch dy=-4.000244',0,-4.000244140625,0],['macMouseFast dy=-37.5',0,-37.5,0],['winNotch dy=-100',0,-100,0],['dy=-120',0,-120,0],['trackpad dx=7 dy=3',7,3,0],['pinch ctrl dy=-3.5',0,-3.5,1]]){
      await fresh();await page.mouse.move(mid.x+200,mid.y-120)
      const a=await cam()
      if(ctrl)await pinch(dy);else{await page.mouse.wheel(dx,dy);await raf()}
      await settle()
      const b=await cam()
      res[name]={dxPx:r3((b[0]-a[0])*a[2]),dyPx:r3((b[1]-a[1])*a[2]),kRatio:r3(b[2]/a[2])}
    }
    res.page=await page.evaluate(()=>({scrollY,scrollX,vv:visualViewport.scale}))
    out(label+' B wheel intents (Auto)',res)
  })

  // C. Anchor continuity through nested boundaries (DOM-level), then reversal and Back
  await section('C',async()=>{
    for(const [w,kid] of [['trading',null],['mv',null]]){
      await fresh()
      const pickW=worlds.find(x=>new RegExp(w==='trading'?'Trading':'Multiverse','i').test(x[1]))?.[0]
      if(!pickW){out(label+' C skip',w);continue}
      const f1=frameOf([pickW]); if(!f1){out(label+' C no interior',pickW);continue}
      const s2=f1.sites.find(s=>s.inside)
      // aim at the nested child's atlas point so two boundaries are crossed
      const target=s2??{x:f1.x,y:f1.y}
      const c0=await cam()
      const P={x:mid.x+(target.x-c0[0])*c0[2],y:mid.y+(target.y-c0[1])*c0[2]}
      await page.mouse.move(P.x,P.y)
      const anchor={x:target.x,y:target.y}
      let maxDrift=0,maxDom=0,seq=[await surface()],maxStep=0,prevK=c0[2]
      const steps=[]
      for(let i=0;i<70;i++){
        const dy=-(6+(i%5)*2.3)
        steps.push(dy)
        await pinch(dy)
        const c=await cam()
        const drift=Math.hypot((anchor.x-c[0])*c[2]-(P.x-mid.x),(anchor.y-c[1])*c[2]-(P.y-mid.y))
        maxDrift=Math.max(maxDrift,drift)
        maxStep=Math.max(maxStep,c[2]/prevK);prevK=c[2]
        // DOM: the world's own element (site button, fringe, or district) must sit where the atlas says
        const el=await page.evaluate(([pick,ref])=>{
          const q=document.querySelector('.sky [data-region="'+ref+'"]')||document.querySelector('.sky button[data-pick="'+pick+'"][data-frame="atlas"]')
          if(!q)return null
          const b=q.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2,tag:q.className}
        },[pickW,f1.id])
        if(el&&/district/.test(el.tag)===false){
          const ex=mid.x+(f1.x-c[0])*c[2],ey=mid.y+(f1.y-c[1])*c[2]
          maxDom=Math.max(maxDom,Math.hypot(el.x-ex,el.y-ey))
        }
        const s=await surface(); if(s!==seq.at(-1))seq.push(s)
      }
      await settle()
      const deep=await cam()
      const visible=await page.evaluate(()=>({buttons:document.querySelectorAll('.sky button.site').length,previews:document.querySelectorAll('.sky .preview').length,bearing:!!document.querySelector('.sky .bearing')}))
      const st=await saved()
      // reverse exactly
      await page.mouse.move(P.x,P.y)
      await page.waitForTimeout(800)
      for(const dy of steps.slice().reverse())await pinch(-dy)
      await settle()
      const rev=await cam()
      const revSurface=await surface(), revSel=await selected()
      const st2=await saved()
      out(label+' C zoom '+pickW,{target:s2?.id,seq,maxAnchorDriftPx:r3(maxDrift),maxSiteDomErrPx:r3(maxDom),maxStepRatio:r3(maxStep),deepK:r3(deep[2]/home[2]),visible,
        backAfterIn:st.back.map(v=>v.surface),pathAfterIn:st.visit.path.map(p=>p.pick),pickAfterIn:st.visit.pick,
        reverse:{surface:revSurface,selected:revSel,camErr:rev.map((x,i)=>r3(x-c0[i])),kRatio:rev[2]/c0[2],back:st2.back.map(v=>v.surface)}})
      // Back twice from here
      await back();const b1={s:await surface(),sel:await selected(),c:(await cam()).map((x,i)=>r3(x-c0[i]))}
      await back();const b2={s:await surface(),sel:await selected(),c:(await cam()).map((x,i)=>r3(x-c0[i]))}
      out(label+' C backs',{b1,b2})
    }
  })

  // E. Sibling and neighbouring-world crossing by trackpad-like pan; Back and manual return
  await section('E',async()=>{
    await fresh()
    const pickW=worlds.find(x=>/Trading/i.test(x[1]))?.[0]??worlds[1][0]
    const f1=frameOf([pickW])
    const kids=f1.sites.filter(s=>s.inside)
    out(label+' E world',{pickW,kids:kids.map(k=>k.id),leaves:f1.sites.length-kids.length})
    const pan=async(dx,dy,n=40)=>{for(let i=0;i<n;i++){await page.mouse.wheel(dx/n,dy/n);await raf()}}
    if(kids.length>=2){
      const [A,B]=kids
      await sky.locator('button[data-pick="'+pickW+'"]').press('Enter');await settle()
      await sky.locator('button[data-pick="'+A.id+'"]').click();await settle()
      await sky.locator('button[data-pick="'+A.id+'"]').press('Enter');await settle()
      const sA=await surface(),cA=await cam()
      await page.mouse.move(mid.x,mid.y)
      const dx=(B.x-A.x)*cA[2],dy=(B.y-A.y)*cA[2]
      await pan(dx/2,dy/2,25)
      const midway=await page.evaluate(()=>[...new Set([...document.querySelectorAll('.sky button.site')].map(b=>b.dataset.frame))])
      await pan(dx/2,dy/2,25);await settle()
      const sB=await surface(),cB=await cam()
      const stB=await saved()
      await page.mouse.move(mid.x,mid.y);await page.waitForTimeout(800)
      await pan(-dx,-dy,50);await settle()
      const sA2=await surface(),cA2=await cam(),selA2=await selected()
      const st3=await saved()
      out(label+' E siblings',{A:A.id,B:B.id,distPx:[r3(dx),r3(dy)],sA,sB,midwayFrames:midway,kSame:r3(cB[2]/cA[2]),backAtB:stB.back.map(v=>v.surface),pickAtB:stB.visit.pick,
        manualReturn:{surface:sA2,camErr:cA2.map((x,i)=>r3(x-cA[i])),selected:selA2,back:st3.back.map(v=>v.surface)}})
      await back();const bb={s:await surface(),c:(await cam()).map((x,i)=>r3(x-cA[i]))}
      out(label+' E back after manual return',bb)
    }
    // neighbouring worlds: from inside world, pan to nearest other world with interior
    await fresh()
    await sky.locator('button[data-pick="'+pickW+'"]').press('Enter');await settle()
    const c1=await cam(),s1=await surface()
    const others=world.root.sites.filter(s=>s.id!==pickW&&s.inside).map(s=>({s,dist:Math.hypot(s.x-f1.x,s.y-f1.y)})).sort((a,b)=>a.dist-b.dist)
    const N=others[0].s
    await page.mouse.move(mid.x,mid.y)
    const dx=(N.x-f1.x)*c1[2],dy=(N.y-f1.y)*c1[2]
    const seq=[s1]
    for(let i=0;i<80;i++){await page.mouse.wheel(dx/80,dy/80);await raf();const s=await surface();if(s!==seq.at(-1))seq.push(s)}
    await settle()
    const c2=await cam(),st=await saved()
    await back()
    out(label+' E neighbour world',{from:pickW,to:N.id,distPx:[r3(dx),r3(dy)],seq,arrived:await page.evaluate(()=>document.querySelector('.sky').dataset.surface),reached:[r3((c2[0]-c1[0])*c1[2]),r3((c2[1]-c1[1])*c1[2])],backs:st.back.map(v=>v.surface),
      afterBack:{s:await surface(),camErr:(await cam()).map((x,i)=>r3(x-c1[i]))}})
  })

  // F. Focus and keyboard after a pointer crossing
  await section('F',async()=>{
    await fresh()
    const h=sky.locator('button[data-pick="harbour"]')
    await h.click();await settle()
    const hb=await box('.sky button[data-pick="harbour"]')
    await page.mouse.move(hb.x,hb.y)
    for(let i=0;i<30&&(await surface())==='atlas';i++)await pinch(-12)
    await settle()
    const active=await page.evaluate(()=>({tag:document.activeElement?.tagName,focus:document.activeElement?.dataset?.focus??null,cls:document.activeElement?.className}))
    const a=await cam()
    await page.keyboard.press('ArrowRight');await settle()
    const b=await cam()
    await page.keyboard.press('Equal');await settle()
    const c=await cam()
    out(label+' F focus after zoom crossing',{surface:await surface(),active,arrowMovedPx:r3((b[0]-a[0])*a[2]),plusRatio:r3(c[2]/b[2])})
    // keyboard-only crossing and return
    await fresh()
    await sky.focus()
    const k0=await cam()
    for(let i=0;i<14;i++){await page.keyboard.press('Equal');await page.waitForTimeout(60)}
    await settle()
    const sIn=await surface()
    for(let i=0;i<14;i++){await page.keyboard.press('Minus');await page.waitForTimeout(60)}
    await settle()
    out(label+' F keyboard zoom',{sIn,sOut:await surface(),camErr:(await cam()).map((x,i)=>r3(x-k0[i])),sel:await selected()})
  })

  // G. Input ownership
  await section('G',async()=>{
    await fresh()
    const c0=await cam()
    const aside=await box('aside')
    await page.mouse.move(aside.x,aside.y)
    const top0=await page.evaluate(()=>document.querySelector('aside').scrollTop)
    await page.mouse.wheel(0,240);await raf()
    await page.keyboard.down('Control');await page.mouse.wheel(0,-20);await page.keyboard.up('Control');await raf()
    const overAside={camSame:(await cam()).every((x,i)=>x===c0[i]),scrolled:(await page.evaluate(()=>document.querySelector('aside').scrollTop))-top0,
      scrollable:await page.evaluate(()=>{const a=document.querySelector('aside');return a.scrollHeight>a.clientHeight}),vv:await page.evaluate(()=>visualViewport.scale)}
    const tools=await box('.mapTools'),hint=await box('.hint'),guide=await box('.mapGuide')
    const dead={}
    for(const [n,b] of [['mapTools',tools],['hint',hint],['mapGuide',guide]]){
      if(!b){dead[n]='absent';continue}
      const a=await cam();await page.mouse.move(b.x,b.y);await page.mouse.wheel(0,-120);await settle()
      const c=await cam();dead[n]={zoomed:c[2]!==a[2],panned:c[0]!==a[0]||c[1]!==a[1],top:await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.className?.toString().slice(0,40),[b.x,b.y])}
    }
    await fresh()
    const hb=await box('.sky button[data-pick="harbour"]')
    // middle click without movement
    await page.mouse.move(hb.x,hb.y);await page.mouse.down({button:'middle'});await page.mouse.up({button:'middle'});await settle()
    const midClick={surface:await surface(),sel:await selected(),camSame:(await cam()).every((x,i)=>x===c0[i])}
    // left drag starting on a site
    await page.mouse.move(hb.x,hb.y);await page.mouse.down();await page.mouse.move(hb.x-60,hb.y+25,{steps:6})
    const during=await cam()
    await page.mouse.wheel(0,-120);await raf()
    const wheelDuringDrag=(await cam())[2]!==during[2]
    await page.mouse.up();await settle()
    const c1=await cam()
    const leftDrag={sel:await selected(),surface:await surface(),movedPx:[r3((c1[0]-c0[0])*c0[2]),r3((c1[1]-c0[1])*c0[2])],wheelDuringDrag}
    // middle drag leaving the map onto the inspector and releasing there
    const before=await cam()
    await page.mouse.move(mid.x,mid.y);await page.mouse.down({button:'middle'})
    await page.mouse.move(aside.x,aside.y,{steps:8});await page.mouse.up({button:'middle'});await settle()
    const after=await cam()
    await page.mouse.move(mid.x+40,mid.y+40,{steps:3});await raf()
    const stuck=(await cam()).some((x,i)=>x!==after[i])
    out(label+' G ownership',{overAside,dead,midClick,leftDrag,middleOut:{movedPx:r3((after[0]-before[0])*before[2]),expectPx:r3(-(aside.x-mid.x)),stuckAfterRelease:stuck,dragging:await sky.getAttribute('data-dragging')},
      page:await page.evaluate(()=>({scrollY,scrollX,vv:visualViewport.scale}))})
  })

  // H. Trial settings survive camera travel
  await section('H',async()=>{
    await fresh()
    await sky.locator('button[data-pick="harbour"]').press('Enter');await settle()
    await sky.locator('button[data-pick="terminal"]').press('Enter');await settle()
    await page.getByRole('button',{name:'Faster',exact:true}).click();await settle()
    const s0=await saved()
    const fT=frameOf(['harbour','terminal']),fA=frameOf(['harbour','audit'])
    const c=await cam()
    await page.mouse.move(mid.x,mid.y)
    const dx=(fA.x-fT.x)*c[2],dy=(fA.y-fT.y)*c[2]
    for(let i=0;i<40;i++){await page.mouse.wheel(dx/40,dy/40);await raf()}
    await settle()
    const s1=await saved()
    out(label+' H trial across travel',{surface:await surface(),casesBefore:s0.visit.cases,casesAfter:s1.visit.cases,positions:s1.positions,via:s1.visit.via?.label,overlay:s1.visit.overlay})
  })

  // I. Bounds and gutters
  await section('I',async()=>{
    await fresh()
    await page.mouse.move(mid.x,mid.y)
    for(let i=0;i<40;i++)await pinch(40)
    await settle()
    const out1=await cam()
    for(let i=0;i<60;i++){await page.mouse.wheel(300,0);await raf()}
    await settle()
    const far=await cam()
    const vis=await page.evaluate(()=>({buttons:document.querySelectorAll('.sky button.site').length,bearing:document.querySelector('.sky .bearing')?.innerText??null}))
    await sky.focus();await page.keyboard.press('0');await settle()
    const fitCam=await cam()
    // gutter zoom at overview: midpoint between two neighbouring worlds
    await fresh()
    const [a,b]=world.root.sites
    const c0=await cam()
    const g={x:mid.x+((a.x+b.x)/2-c0[0])*c0[2],y:mid.y+((a.y+b.y)/2-c0[1])*c0[2]-90}
    await page.mouse.move(g.x,g.y)
    for(let i=0;i<80;i++)await pinch(-15)
    await settle()
    const gc=await cam()
    const gv=await page.evaluate(()=>({buttons:document.querySelectorAll('.sky button.site').length,fringe:document.querySelectorAll('.sky .fringe').length,bearing:document.querySelector('.sky .bearing')?.innerText??null}))
    out(label+' I bounds',{minZoomRatio:r3(out1[2]/home[2]),farPanPx:r3((far[0]-out1[0])*out1[2]),farVisible:vis,fitVsHome:fitCam.map((x,i)=>r3(x-home[i])),
      gutter:{kRatio:r3(gc[2]/home[2]),surface:await surface(),...gv}})
  })

  // K. Threshold oscillation and Back accumulation
  await section('K',async()=>{
    await fresh()
    const hb=await box('.sky button[data-pick="harbour"]')
    await page.mouse.move(hb.x,hb.y)
    for(let i=0;i<40&&(await surface())==='atlas';i++)await pinch(-6)
    const kIn=(await cam())[2]
    let outSteps=0
    await page.waitForTimeout(750)
    for(let i=0;i<40&&(await surface())!=='atlas';i++){await pinch(6);outSteps++}
    const kOut=(await cam())[2]
    for(let cycle=0;cycle<2;cycle++){
      await page.waitForTimeout(750)
      for(let i=0;i<40&&(await surface())==='atlas';i++)await pinch(-6)
      await page.waitForTimeout(750)
      for(let i=0;i<40&&(await surface())!=='atlas';i++)await pinch(6)
    }
    const st=await saved()
    out(label+' K hysteresis',{enterAt:r3(kIn/home[2]),exitAt:r3(kOut/home[2]),outSteps,backs:st.back.map(v=>v.surface)})
  })
  out(label+' issues',issues)
  await ctx.close()
}

const b=await chromium.launch()
console.log('Chromium',b.version())
try{await run(b,'CR')}finally{await b.close()}
try{
  const w=await webkit.launch()
  console.log('WebKit',w.version())
  await w.close()
}catch(e){console.log('WebKit unavailable: '+String(e.message).split('\n')[0])}
