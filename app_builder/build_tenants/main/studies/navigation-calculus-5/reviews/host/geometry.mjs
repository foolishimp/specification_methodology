import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const url=pathToFileURL(resolve('dist/multiverse-lab/navigation-calculus-5/index.html')).href
const browser=await chromium.launch()
const openPage=async (width=1380,height=865,opts={})=>{let ctx=await browser.newContext({offline:true,viewport:{width,height},...opts});let p=await ctx.newPage();p.setDefaultTimeout(3500);let problems=[];p.on('pageerror',e=>problems.push(e.message));p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))problems.push(r.url())});await p.goto(url);await p.waitForSelector('.sky');await p.evaluate(()=>document.fonts.ready);return {p,ctx,problems}};const center=r=>({x:r.x+r.width/2,y:r.y+r.height/2}); const point=async loc=>center(await loc.boundingBox());const frame=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const pause=ms=>new Promise(r=>setTimeout(r,ms));const title=p=>p.locator('h1').innerText();
try{
const {p,ctx,problems}=await openPage(1440,900,{reducedMotion:'reduce'})
const btn=name=>p.getByRole('button',{name,exact:true})
const choice=name=>p.getByLabel(name,{exact:true})
const click=async name=>{await btn(name).click();await frame(p)}
const sky=p.locator('.sky'), panel=p.locator('aside'), by=id=>sky.locator('button[data-pick="'+id+'"]').first()
const snap=()=>sky.evaluate(el=>({camera:el.dataset.camera.split(',').map(Number),surface:el.dataset.surface,caption:document.querySelector('h1').innerText}))
const cam=async()=>(await snap()).camera
const same=(x,y,tol=1e-6)=>assert.ok(Math.abs(x-y)<=tol,x+' vs '+y)
const sameCam=(a,b,tol)=>a.forEach((x,i)=>same(x,b[i],tol))
const press=async key=>{await p.keyboard.press(key);await frame(p)}
const keyEnter=async id=>{await by(id).press('Enter');await frame(p)}
const opt=async(name,value)=>{await choice(name).selectOption(value);await frame(p)}
const move=async (a,b,button='middle',steps=12)=>{await p.mouse.move(a.x,a.y);await p.mouse.down({button});await p.mouse.move(b.x,b.y,{steps});await p.mouse.up({button});await frame(p)}
const wheel=async(x,y,delta,ctrl=false)=>{await p.mouse.move(x,y);if(ctrl)await p.keyboard.down('Control');await p.mouse.wheel(0,delta);if(ctrl)await p.keyboard.up('Control');await frame(p)}
const check=async(label,v)=>console.log(label,JSON.stringify(v??await snap()))
const view=p.getByRole('group',{name:'Canvas renderer',exact:true})
const kinds=['Terrain','Process','Operations']
const choose=async name=>{const btnV=view.getByRole('button',{name,exact:true});await btnV.click();await frame(p);assert.equal(await btnV.getAttribute('aria-pressed'),'true')}
const settle=async()=>{await p.waitForFunction(()=>!document.querySelector('.sky[data-moving="yes"]'));await frame(p)}
const find5=async id=>{
 await p.locator('button.search').click()
 const box=p.getByRole('searchbox');await box.fill(id)
 const result=p.locator('.results button').filter({has:p.locator('small').filter({hasText:id+' ·'})})
 await result.first().click();await settle()
}
const back5=async()=>{await p.locator('nav[aria-label=Location]').getByRole('button',{name:'Back',exact:true}).click();await settle()}
const enter5=async id=>{await keyEnter(id);await settle()}
const selected=async()=>await sky.locator('button.site.selected').evaluateAll(els=>els.map(el=>[el.dataset.frame,el.dataset.pick]))
const noFlow=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
const heading=async()=>p.locator('h1').innerText()
const readState=async()=>{
 await click('Save place')
 return p.evaluate(()=>JSON.parse(localStorage.getItem('multiverse.navigation.study5.canvas.private')))
}
const stateFor=async()=>{
 const before=await readState()
 if(!before||!before.visit)throw Error('saved visit unavailable')
 const {focus,scroll,listScroll,...v}=before.visit
 return {v,back:before.back,kept:before.kept,positions:before.positions,cam:await cam(),selection:await selected(),inspected:await heading(),overlay:await choice('Overlay').inputValue(),detail:await choice('Detail').inputValue()}
}
const scan=async scope=>{
 const res=await p.evaluate(()=>{
  const vis=el=>el.offsetWidth>0&&el.offsetHeight>0
  const controls=[...document.querySelectorAll('header button,header select,.drawingGroup button,.motionChoice select,nav button,.toolbar button,.toolbar select,.sky button[tabindex="0"],.sky button.districtLabel,.miniDock button,.miniDock select')].filter(vis)
  const missed=[],cut=[],over=[]
  const r=document.querySelector('.sky').getBoundingClientRect()
  for(const el of controls){
    const b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2
    if(el.closest('.sky')&&(x<r.left||x>r.right||y<r.top||y>r.bottom))continue
    const top=document.elementFromPoint(x,y)
    const n=el.getAttribute('aria-label')||el.dataset.pick||el.textContent.slice(0,15)
    if(top&&!el.contains(top)&&!el.closest('.trail')&&!el.closest('.sky')?.contains(top))missed.push([n,top.className?.baseVal||top.className])
    if(el.matches('.site')&&el.offsetHeight+4<el.scrollHeight&&el.querySelector('.instrumentTitle'))over.push([n,el.offsetWidth,el.offsetHeight,el.scrollHeight])
    for(const sub of el.querySelectorAll('.instrumentTitle strong,.instrumentReading b')){
     if(sub.scrollWidth>sub.clientWidth+3||sub.scrollHeight>sub.clientHeight+3)cut.push(sub.innerText.slice(0,26))
    }
  }
  return {missed,over,cut,spill:document.documentElement.scrollWidth-window.innerWidth}
 })
 return res
}
for(const [w,h] of [[1440,900],[1280,800],[1110,812],[1024,768],[768,1024],[701,820],[700,820],[430,932],[390,844],[360,800],[320,731]]){
 await p.setViewportSize({width:w,height:h});await frame(p);await pause(65)
 await click('Return to overview')
 for(const world of ['atlas','harbour','regional']){
  if(world!=='atlas')await enter5(world)
  const outcome=[]
  for(const name of kinds){
   await choose(name);const t=await scan()
   if(t.missed.length||t.over.length||t.spill||t.cut.length)outcome.push([name.slice(0,1),t.spill,t.missed.slice(0,4),t.over.slice(0,2),t.cut.length])
  }
  if(outcome.length)console.log(w,world,JSON.stringify(outcome))
 }
}

assert.deepEqual(problems,[])
console.log('No external requests or page errors')
await ctx.close()
} finally { await browser.close() }
