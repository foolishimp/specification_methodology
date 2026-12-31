// Reviewer probe 9 (recheck c): when the minimap appears automatically, and what stays intact around that rule.
import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const dist=new URL('../dist/multiverse-lab/navigation-calculus-4/',import.meta.url)
console.log('html sha256',createHash('sha256').update(await readFile(new URL('index.html',dist))).digest('hex'))
const {autoMini}=await import(new URL('../studies/navigation-calculus-4/detail.mjs',import.meta.url))
const out=(ok,name,extra='')=>console.log((ok===null?'NOTE ':ok?'PASS ':'FAIL ')+name+(extra?' · '+extra:''))
out(!autoMini({w:900,h:550},149.999)&&autoMini({w:900,h:550},150)&&!autoMini({w:899,h:550},400)&&!autoMini({w:900,h:549},400)&&!autoMini({w:2000,h:1200},100),
  'rule function: needs 900 × 550 and at least 150%')
const browser=await chromium.launch()
const issues=[]
async function open(width,height){
  const ctx=await browser.newContext({offline:true,viewport:{width,height}})
  const page=await ctx.newPage()
  page.setDefaultTimeout(4000)
  page.on('pageerror',e=>issues.push(e.message))
  page.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))issues.push(r.url())})
  await page.goto(new URL('index.html',dist).href);await page.evaluate(()=>localStorage.clear());await page.reload()
  const sky=page.locator('.sky')
  const idle=async()=>{await page.locator('.sky[data-moving="no"]').waitFor();await page.waitForTimeout(60)}
  await idle()
  const k0=Number((await sky.getAttribute('data-camera')).split(',')[2])
  const st=()=>page.evaluate(k0=>{
    const sky=document.querySelector('.sky'),t=document.querySelector('.miniToggle'),plot=document.querySelector('.miniPlot'),loc=document.querySelector('.locator')
    const [x,y,k]=sky.dataset.camera.split(',').map(Number)
    const covered=[...sky.querySelectorAll('button.site')].filter(n=>{const b=n.getBoundingClientRect(),top=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)
      return top&&loc&&loc.contains(top)}).length
    return {surface:sky.dataset.surface,percent:k/k0*100,x,y,k,open:t?.getAttribute('aria-expanded')==='true',panel:!!plot,scope:plot?.dataset.scope??null,
      w:sky.clientWidth,h:sky.clientHeight,covered,readout:document.querySelector('[aria-label="Fit map"] small').innerText}
  },k0)
  const button=name=>page.getByRole('button',{name,exact:true})
  const click=async name=>{await button(name).click();await idle()}
  const enter=async id=>{await sky.locator('button[data-pick="'+id+'"]').first().press('Enter');await idle()}
  const back=async()=>{await page.locator('nav').getByRole('button',{name:'Back',exact:true}).click();await idle()}
  return {ctx,page,sky,idle,st,click,enter,back,button,detail:page.getByRole('combobox',{name:'Detail',exact:true})}
}
const rule=s=>s.surface!=='atlas'&&s.w>=900&&s.h>=550&&s.percent>=150
const f=s=>s.surface+'@'+s.percent.toFixed(1)+'%'+(s.open?' open':' closed')

// A. The reproduced case: Hold, select a compact symbol in another world near overview
try{
  const p=await open(1440,900)
  const t=await p.sky.locator('button[data-pick="chain"]').first().boundingBox()
  await p.enter('chain');await p.detail.selectOption('Hold');await p.click('Return to overview')
  await p.page.mouse.move(t.x+t.width/2,t.y+t.height/2);await p.page.mouse.wheel(0,-100);await p.page.waitForTimeout(140);await p.idle()
  const before=await p.st()
  const b=await p.sky.locator('button.site.micro[data-frame="compute"]').first().boundingBox()
  await p.page.mouse.click(b.x+b.width/2,b.y+b.height/2);await p.idle()
  const after=await p.st()
  out(after.surface==='compute'&&!after.open&&!after.panel&&after.covered===0&&after.k===before.k&&after.percent<150,
    'A1 Hold selection in another world near overview: route moves, minimap stays closed, nothing covered, camera same',f(before)+' → '+f(after)+' · readout '+after.readout)
  // B. On demand at that shallow scale, by keyboard, then usable and collapsible
  await p.button('Minimap').focus();await p.page.keyboard.press('Enter');await p.idle()
  const shown=await p.st()
  await p.page.locator('.miniPlot').focus();await p.page.keyboard.press('ArrowRight');await p.idle()
  const panned=await p.st()
  await p.click('Minimap')
  const shut=await p.st()
  out(shown.open&&shown.panel&&panned.x>shown.x&&panned.k===shown.k&&!shut.open&&!shut.panel,'B1 on demand at shallow scale: opens by keyboard, arrows pan at same scale, collapses',f(shown)+' scope '+shown.scope)
  await p.ctx.close()
}catch(e){out(false,'A/B','probe error: '+e.message.split('\n')[0])}

// B2. On demand at the overview itself and at the zoom floor; manual open is sticky through travel
try{
  const p=await open(1440,900)
  await p.click('Minimap');const root=await p.st()
  for(let i=0;i<4;i++)await p.click('Zoom out')
  const floor=await p.st()
  await p.click('Fit map');await p.enter('harbour');await p.enter('terminal');const deep=await p.st()
  await p.click('Return to overview');const home=await p.st()
  out([root,floor,deep,home].every(s=>s.open&&s.panel),'B2 manual open holds at overview, floor, depth and back',[root,floor,deep,home].map(f).join(' | '))
  await p.click('Minimap')
  await p.enter('harbour');await p.enter('terminal');const closedDeep=await p.st()
  out(!closedDeep.open&&!closedDeep.panel,'B3 manual collapse holds at depth',f(closedDeep))
  await p.ctx.close()
}catch(e){out(false,'B2','probe error: '+e.message.split('\n')[0])}

// C. Sweep across the threshold in both directions and on a smaller map; the state must equal my statement of the rule at every settled step
for(const [w,h] of [[1440,900],[1180,700],[1700,640]]){
  try{
    const p=await open(w,h)
    await p.enter('harbour')
    const seen=[];let wrong=0
    const note=async()=>{const s=await p.st();seen.push(s);if(s.open!==rule(s)||s.panel!==s.open)wrong++}
    await note()
    for(let i=0;i<7;i++){await p.click('Zoom out');await note()}
    for(let i=0;i<9;i++){await p.click('Zoom in');await note()}
    await p.enter('terminal').catch(()=>{});await note()
    const s0=seen[0]
    out(wrong===0,'C sweep at viewport '+w+'×'+h+' (map '+s0.w+'×'+s0.h+'): automatic state equals depth ≥ 1 and map ≥ 900×550 and ≥ 150% at all '+seen.length+' steps',
      seen.map(f).join(' | '))
    await p.ctx.close()
  }catch(e){out(false,'C '+w+'×'+h,'probe error: '+e.message.split('\n')[0])}
}

// D. Deep zoom: opens, then pin, drag, scale, route and Back
try{
  const p=await open(1440,900)
  const plot=p.page.locator('.miniPlot')
  await p.enter('harbour');await p.enter('terminal')
  const s0=await p.st()
  const win=await plot.locator('.windowBox').boundingBox(),r=await plot.boundingBox()
  const x=win.x+win.width/2,y=win.y+win.height/2
  await p.page.mouse.move(x,y);await p.page.mouse.down()
  await p.page.mouse.move(x+156.96*255/1015*r.width/192,y,{steps:10})
  const mid=await p.st()
  await p.page.mouse.up();await p.idle()
  const s1=await p.st()
  await p.back();const s2=await p.st()
  const rel=(a,b)=>Math.abs(a-b)<=1e-12*Math.abs(a)
  out(s0.open&&s0.scope==='["harbour"]'&&mid.scope==='["harbour"]'&&rel(s0.k,s1.k)&&s1.surface==='audit'&&s2.surface==='terminal'&&rel(s0.x,s2.x)&&rel(s0.k,s2.k)&&s1.open,
    'D1 deep zoom opens automatically; drag keeps scale and scope, changes route to the sibling, one Back returns',f(s0)+' → '+f(s1)+' → '+f(s2))
  await p.page.getByRole('combobox',{name:'Minimap scope',exact:true}).selectOption('[]');await p.idle()
  const pinned=await p.st()
  await p.sky.focus()
  let low=null
  for(let i=0;i<12&&!low;i++){await p.page.keyboard.press('-');await p.idle();const s=await p.st();if(s.percent<150)low=s}
  for(let i=0;i<6;i++){await p.page.keyboard.press('+');await p.idle()}
  await p.enter('harbour').catch(()=>{})
  const again=await p.st()
  out(pinned.scope==='[]'&&low&&!low.open&&again.open===rule(again)&&(!again.open||again.scope==='[]'),
    'D2 pinned scope survives an automatic close below 150% and shows again when the map is deep enough',f(pinned)+' → '+(low?f(low):'never below 150')+' → '+f(again)+' scope '+again.scope)
  await p.ctx.close()
}catch(e){out(false,'D','probe error: '+e.message.split('\n')[0])}

// E. Direct consequences: flips during one flight, and keyboard focus when the panel closes itself
try{
  const p=await open(1440,900)
  await p.page.evaluate(()=>{window.__flips=[];let last=null
    const tick=()=>{const v=document.querySelector('.miniToggle')?.getAttribute('aria-expanded');if(v!==last){window.__flips.push(v);last=v};requestAnimationFrame(tick)};tick()})
  await p.enter('harbour');await p.enter('terminal')
  const inFlips=await p.page.evaluate(()=>window.__flips.splice(0).join('>'))
  await p.click('Return to overview')
  const outFlips=await p.page.evaluate(()=>window.__flips.splice(0).join('>'))
  out(null,'E1 toggle states seen frame by frame','overview → Harbour → terminal: '+inFlips+' · terminal → overview: '+outFlips)
  await p.enter('harbour');await p.enter('terminal')
  await p.page.locator('.miniPlot').focus()
  const b=await p.sky.boundingBox()
  await p.page.mouse.move(b.x+b.width/2,b.y+b.height/2)
  for(let i=0;i<14;i++){await p.page.mouse.wheel(0,100);await p.page.waitForTimeout(90)}
  await p.idle()
  const s=await p.st(),active=await p.page.evaluate(()=>document.activeElement?.getAttribute('aria-label')||document.activeElement?.tagName)
  out(null,'E2 keyboard focus was on the minimap when wheel zoom-out closed it',f(s)+' · focus now on: '+active)
  await p.ctx.close()
}catch(e){out(false,'E','probe error: '+e.message.split('\n')[0])}
out(!issues.length,'no page errors or non-local requests',issues.slice(0,3).join())
await browser.close()
