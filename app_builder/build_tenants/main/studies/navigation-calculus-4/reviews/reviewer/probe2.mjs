// Reviewer probe 2 (Playwright, offline, frozen dist page, no rebuild).
import {chromium} from 'playwright'
const url=new URL('../dist/multiverse-lab/navigation-calculus-4/index.html',import.meta.url).href
const browser=await chromium.launch()
console.log('Chromium',browser.version())
const ctx=await browser.newContext({offline:true,viewport:{width:1440,height:900}})
const page=await ctx.newPage()
page.setDefaultTimeout(4000)
const issues=[]
page.on('pageerror',e=>issues.push('pageerror '+e.message))
page.on('console',m=>{if(m.type()==='error')issues.push('console '+m.text())})
page.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))issues.push('request '+r.url())})
const sky=page.locator('.sky'),weave=sky.locator('.weave'),plot=page.locator('.miniPlot')
const button=name=>page.getByRole('button',{name,exact:true})
const select=name=>page.getByRole('combobox',{name,exact:true})
const detail=select('Detail')
const idle=async()=>{await page.locator('.sky[data-moving="no"]').waitFor();await page.waitForTimeout(40)}
const cam=async()=>(await sky.getAttribute('data-camera')).split(',').map(Number)
const surface=()=>sky.getAttribute('data-surface')
const eq=(a,b)=>a.every((x,i)=>Math.abs(x-b[i])<=1e-9*Math.max(1,Math.abs(x)))
const click=async name=>{await button(name).click();await idle()}
const enter=async id=>{await sky.locator('button[data-pick="'+id+'"]').first().press('Enter');await idle()}
const mode=async m=>{await detail.selectOption(m);await idle()}
const exp=async()=>await weave.count()?Number(await weave.getAttribute('data-expanded')):null
const stats=()=>weave.evaluate(el=>({...el.dataset}))
const saveView=async name=>{await click('My views');await page.getByLabel('View name').fill(name);await click('Save view');await click('Close')}
const openView=async name=>{await click('My views');await click('Open view '+name)}
const place=async()=>{await click('Save place');return page.evaluate(()=>JSON.parse(localStorage.getItem('multiverse.navigation.study4.canvas.private')))}
const fresh=async()=>{await page.goto(url);await page.evaluate(()=>localStorage.clear());await page.reload();await idle()}
const log=(ok,name,extra='')=>console.log((ok===null?'NOTE ':ok?'PASS ':'FAIL ')+name+(extra?' · '+extra:''))
async function step(name,fn){
  try{await fresh();await fn()}catch(e){log(false,name,'probe error: '+e.message.split('\n')[0])}
}

await step('C1',async()=>{
  await enter('harbour');await enter('terminal')
  await sky.focus();await page.keyboard.press('ArrowRight');await idle();await page.keyboard.press('ArrowDown');await idle()
  await click('Zoom out')
  const c0=await cam(),s0=await surface(),moved=[]
  for(const m of ['Maximum','Minimal','Hold','Custom','Maximum','Hold','Automatic']){
    await mode(m)
    if(!eq(await cam(),c0)||await surface()!==s0)moved.push(m)
  }
  await click('Areas');await click('Focus Harbour Works › Energy terminal')
  if(!eq(await cam(),c0))moved.push('Focus')
  await click('Areas');await page.getByLabel('Find a region').fill('Trading desk')
  await select('Detail for Trading desk').selectOption('Maximum');await click('Done')
  if(!eq(await cam(),c0)||await surface()!==s0)moved.push('rule')
  log(!moved.length,'C1 detail, Focus and area rules leave camera and route unchanged',moved.join()||s0+' '+c0.map(x=>x.toFixed(3)).join())
})

await step('C2',async()=>{
  await enter('harbour');await enter('terminal')
  const names=()=>sky.locator('button.site').evaluateAll(n=>n.map(x=>x.dataset.frame+'/'+x.dataset.pick).sort().join())
  const auto=await names()
  await mode('Hold')
  const held=await names(),e0=await exp(),seen=[]
  log(auto===held,'C2a Hold at the moment of selection shows the same interactive places as Automatic',auto===held?'':'auto ['+auto+'] hold ['+held+']')
  for(let i=0;i<6;i++){await click('Zoom out');seen.push(await exp())}
  const zoomedOut=await surface()
  await sky.focus()
  for(const k of ['ArrowLeft','ArrowLeft','ArrowUp','ArrowRight']){await page.keyboard.press(k);await idle();seen.push(await exp())}
  const b=await sky.boundingBox()
  await page.mouse.move(b.x+b.width*.7,b.y+b.height*.6);await page.mouse.down()
  await page.mouse.move(b.x+b.width*.3,b.y+b.height*.4,{steps:8});await page.mouse.up();await idle();seen.push(await exp())
  await page.mouse.move(b.x+b.width/2,b.y+b.height/2)
  for(let i=0;i<5;i++){await page.mouse.wheel(0,-120);await page.waitForTimeout(60)}
  await idle();seen.push(await exp())
  log(seen.every(x=>x===e0),'C2b Hold keeps the same open set through zoom, keys, drag and wheel','open '+e0+' · after zoom-out at '+zoomedOut+' · now '+await surface()+' · seen '+[...new Set(seen)].join())
  log(await detail.inputValue()==='Hold','C2c still Hold after travel')
})

await step('C3',async()=>{
  await mode('Maximum')
  const at100=await stats()
  const overlap=()=>sky.locator('.districtLabel').evaluateAll(nodes=>{
    const r=nodes.map(n=>n.getBoundingClientRect());let hit=0,blocked=0
    for(let i=0;i<r.length;i++){
      for(let j=i+1;j<r.length;j++)if(r[i].left<r[j].right&&r[j].left<r[i].right&&r[i].top<r[j].bottom&&r[j].top<r[i].bottom)hit++
      if(!nodes[i].contains(document.elementFromPoint(r[i].x+r[i].width/2,r[i].y+r[i].height/2)))blocked++
    }
    return {labels:r.length,overlapping:hit,blocked}
  })
  const l100=await overlap()
  for(let i=0;i<4;i++)await click('Zoom out')
  const s=await stats(),c=await cam()
  const drawn=await weave.evaluate(el=>{
    const paths=[...el.querySelectorAll('path')].map(p=>(p.getAttribute('d').match(/M/g)||[]).length)
    return {cross:paths[0],local:paths[1],dots:paths.slice(2).reduce((a,b)=>a+b,0),colours:paths.length-2}
  })
  const lf=await overlap()
  log(s.marks==='761'&&s.expanded==='151'&&s.links==='482'&&s.cross==='657'&&drawn.dots===761&&drawn.local===482&&drawn.cross===657,
    'C3a Maximum at the zoom floor draws every placement and every resolvable link',JSON.stringify({...s,drawn}))
  log(null,'C3b labels at 100% and at floor',JSON.stringify({at100:{...at100,...l100},floor:lf}))
  await mode('Minimal');const min=await stats()
  await mode('Automatic')
  log(min.marks==='7'&&min.expanded==='1'&&await weave.count()===0,'C3c Minimal at overview shows 7 marks, Automatic has no weave layer',JSON.stringify(min))
  log(eq(await cam(),c),'C3d camera unchanged across those switches at the floor')
})

await step('C4',async()=>{
  await enter('harbour');await enter('terminal')
  const edges=()=>sky.locator('svg.routes > g:not(.weave)').evaluateAll(g=>({total:g.length,
    solid:g.filter(x=>x.querySelectorAll('path')[1]?.getAttribute('stroke-dasharray')==='none').length}))
  const a=await edges()
  await mode('Hold');const h=await edges(),hs=await stats()
  await mode('Maximum');const m=await edges()
  log(null,'C4 relationship rendering at the same close camera',
    'Automatic '+JSON.stringify(a)+' (solid=input binding, dashed=other) · Hold '+JSON.stringify(h)+' weave links '+hs.links+' · Maximum '+JSON.stringify(m))
})

await step('C5',async()=>{
  await enter('harbour');await enter('terminal')
  await saveView('T0')
  const before=await place()
  await click('Faster')
  const changed=await place()
  const bar=await page.locator('.contextBar').innerText().catch(()=>'' )
  await openView('T0')
  const after=await place()
  const bar2=await page.locator('.contextBar').innerText().catch(()=>'' )
  const j=JSON.stringify
  log(j(before.visit.cases)!==j(changed.visit.cases)&&j(after.visit.cases)===j(changed.visit.cases)&&bar===bar2,
    'C5a opening a view saved before a trial change keeps the current trial',j(before.visit.cases)+' → '+j(changed.visit.cases)+' → '+j(after.visit.cases))
  log(j(after.positions)===j(changed.positions)&&j(after.kept)===j(changed.kept)&&after.back.length===changed.back.length+1&&after.visit.via===null&&after.visit.mirror===null,
    'C5b layout and kept unchanged, one Back entry added, arrival and inspection clear')
  const stored=await page.evaluate(()=>localStorage.getItem('multiverse.navigation.study4.views'))
  log(!/cases|via|mirror|back|positions|kept/.test(stored),'C5c stored view bytes carry no trial, history or layout fields',String(stored.length)+' bytes')
})

await step('C6',async()=>{
  await mode('Hold');await saveView('VH')
  await click('Areas');await click('Focus Harbour Works');await saveView('VC')
  const customOpen=await exp()
  await mode('Automatic')
  await enter('harbour')
  const c0=await cam()
  await openView('VH');const m1=await detail.inputValue()
  await openView('VC');const m2=await detail.inputValue(),e2=await exp()
  await mode('Maximum')
  await sky.focus();await page.keyboard.press('ArrowRight');await idle()
  await page.locator('nav').getByRole('button',{name:'Back',exact:true}).click();await idle()
  const b1=await detail.inputValue()
  await page.locator('nav').getByRole('button',{name:'Back',exact:true}).click();await idle()
  const b2=await detail.inputValue(),cb=await cam(),sb=await surface()
  log(m1==='Hold'&&m2==='Custom'&&e2===customOpen&&b1==='Hold'&&b2==='Automatic'&&eq(cb,c0)&&sb==='harbour',
    'C6 chained named views restore their detail; Back unwinds detail and camera in order',[m1,m2,e2+'/'+customOpen,b1,b2,sb].join())
})

await step('C7',async()=>{
  await enter('harbour');await enter('terminal')
  const toggle=button('Minimap')
  const auto=await toggle.getAttribute('aria-expanded')
  await toggle.focus();await page.keyboard.press('Enter');await idle()
  const closed=await toggle.getAttribute('aria-expanded'),gone=await plot.count()===0
  await enter('gate').catch(()=>{})
  await sky.focus();await page.keyboard.press('ArrowRight');await idle()
  const stays=await toggle.getAttribute('aria-expanded')
  await toggle.focus();await page.keyboard.press('Enter');await idle()
  log(auto==='true'&&closed==='false'&&gone&&stays==='false'&&await plot.count()===1,'C7a minimap opens at depth, collapses by keyboard, stays collapsed while travelling, reopens',[auto,closed,stays].join())
  const c0=await cam()
  await plot.focus();await page.keyboard.press('ArrowRight');await idle();const c1=await cam()
  await page.keyboard.press('Shift+ArrowRight');await idle();const c2=await cam()
  const big=c1[0]-c0[0],small=c2[0]-c1[0]
  log(big>0&&small>0&&small<big&&c2[2]===c0[2]&&c2[1]===c0[1],'C7b minimap arrows pan at unchanged scale, Shift moves less',big.toFixed(2)+' / '+small.toFixed(2))
  await select('Minimap scope').selectOption('[]');await idle()
  await plot.focus();await page.keyboard.press('Enter');await idle();const c3=await cam()
  log(Math.abs(c3[0])<1e-6&&Math.abs(c3[1])<1e-6&&c3[2]===c0[2],'C7c Enter centres the pinned All worlds scope at unchanged scale',c3.map(x=>x.toFixed(3)).join()+' surface '+await surface())
  const scopeNow=await plot.getAttribute('data-scope')
  await page.locator('nav').getByRole('button',{name:'Back',exact:true}).click();await idle()
  log(scopeNow==='[]'&&await plot.getAttribute('data-scope')==='[]','C7d pin persists across travel and Back')
  await click('Areas')
  const inDialog=await page.evaluate(()=>document.activeElement?.getAttribute('aria-label'))
  await page.keyboard.type('Energy audit');await page.keyboard.press('Tab');await page.keyboard.press('Tab')
  const onRow=await page.evaluate(()=>document.activeElement?.getAttribute('aria-label'))
  await page.keyboard.press('Escape');await idle()
  const after=await page.evaluate(()=>document.activeElement?.getAttribute('aria-label')||document.activeElement?.tagName)
  log(inDialog==='Find a region'&&/^Detail for /.test(onRow||'')&&await page.locator('dialog').count()===0,'C7e Areas dialog is keyboard operable and Escape closes it','focus: '+inDialog+' → '+onRow+' → after close '+after)
  let tabs=0,reached=false
  await page.locator('button.brand').focus()
  for(;tabs<120&&!reached;tabs++){await page.keyboard.press('Tab');reached=await page.evaluate(()=>document.activeElement?.classList.contains('miniPlot'))}
  log(reached,'C7f minimap reachable in tab order',tabs+' Tab presses from the brand button')
})

await step('C8',async()=>{
  await enter('harbour');await enter('terminal')
  for(const m of ['Minimal','Hold','Maximum']){
    await mode(m)
    const c0=await cam(),e0=await stats(),s0=await surface()
    const w=await plot.locator('.windowBox').boundingBox(),r=await plot.boundingBox()
    const x=w.x+w.width/2,y=w.y+w.height/2
    await page.mouse.move(x,y);await page.mouse.down()
    await page.mouse.move(x+156.96*255/1015*r.width/192,y,{steps:10})
    const during=await plot.getAttribute('data-scope')
    await page.mouse.up();await idle()
    const c1=await cam(),e1=await stats(),s1=await surface()
    await page.locator('nav').getByRole('button',{name:'Back',exact:true}).click();await idle()
    const c2=await cam()
    log(c1[2]===c0[2]&&c1[0]!==c0[0]&&during==='["harbour"]'&&eq(c2,c0)&&await detail.inputValue()===m&&(m==='Minimal'||e1.expanded===e0.expanded),
      'C8 minimap drag in '+m+': fixed scale, scope held, one Back returns',s0+'→'+s1+' open '+e0.expanded+'→'+e1.expanded+' marks '+e0.marks+'→'+e1.marks)
  }
})

await step('C9',async()=>{
  await enter('harbour');await mode('Hold')
  const e0=await exp(),c0=await cam()
  await click('Arrange places')
  const disabled=await detail.isDisabled(),noWeave=await weave.count()===0,noMini=await page.locator('.miniDock').count()===0
  await sky.locator('button[data-pick="terminal"]').first().click();await page.keyboard.press('ArrowRight');await idle()
  await click('Arrange places')
  const e1=await exp()
  log(disabled&&noWeave&&e1===e0&&await detail.inputValue()==='Hold','C9a Arrange suspends detail and returns to the same Hold set after a private move',JSON.stringify({disabled,noWeave,noMini,e0,e1}))
  await saveView('Moved')
  await button('List').click();await button('Map').click();await idle()
  log(await detail.inputValue()==='Hold'&&await exp()===e0,'C9b List and back to Map keeps detail')
  await page.reload();await idle()
  await openView('Moved')
  log(await detail.inputValue()==='Hold'&&await exp()===e0&&await surface()==='harbour','C9c view saved after a private move reopens after reload',await page.locator('[role=status]').last().innerText())
})

await step('C10',async()=>{
  await enter('harbour');await enter('terminal')
  await click('Areas');await click('Focus Trading desk')
  const summary=page.locator('button.summary')
  const shown=await summary.count()===1?await summary.innerText():''
  log(null,'C10 Focus on a distant branch while standing elsewhere','camera stays at '+await surface()+'; canvas shows: '+shown.replace(/\s+/g,' '))
  await mode('Hold')
  await button('Find a subject').click();await page.getByRole('searchbox').fill('Trading desk')
  await page.locator('.results button').first().click();await idle()
  log(null,'C10b after Find under Hold','surface '+await surface()+' · summary '+(await summary.count()?(await summary.innerText()).replace(/\s+/g,' '):'none')+' · open '+await exp())
})

await step('C11',async()=>{
  const run=async label=>{
    await sky.focus()
    const t=await page.evaluate(()=>new Promise(done=>{
      const gaps=[];let last=performance.now(),n=0
      const el=document.querySelector('.sky')
      function tick(now){
        gaps.push(now-last);last=now
        el.dispatchEvent(new WheelEvent('wheel',{deltaX:n<30?14:-14,deltaY:0,bubbles:true,cancelable:true,clientX:700,clientY:450}))
        if(++n<60)requestAnimationFrame(tick);else{gaps.sort((a,b)=>a-b);done({median:gaps[30],p95:gaps[57],max:gaps[59]})}
      }
      requestAnimationFrame(tick)
    }))
    console.log('NOTE C11 frame gaps ms during 60 pan events · '+label+' · '+JSON.stringify(Object.fromEntries(Object.entries(t).map(([k,v])=>[k,+v.toFixed(1)]))))
  }
  await run('Automatic 100%')
  await mode('Maximum');await run('Maximum 100%')
  for(let i=0;i<4;i++)await click('Zoom out')
  await run('Maximum floor')
  await click('Fit map');await enter('harbour').catch(()=>{})
  await run('Maximum close')
})

console.log(issues.length?'FAIL page errors or requests: '+JSON.stringify(issues.slice(0,6)):'PASS no page errors, console errors or non-local requests')
await browser.close()
