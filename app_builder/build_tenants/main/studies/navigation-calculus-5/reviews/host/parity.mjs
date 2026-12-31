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

await opt('Camera motion','Instant')
const ids5=async()=>sky.evaluate(el=>Array.from(el.querySelectorAll('button[data-pick],button.districtLabel'),b=>[b.dataset.frame,b.dataset.pick,b.getAttribute('aria-label'),b.tabIndex,b.getAttribute('aria-pressed')].join('|')).sort())
const problems5=[]
let total5=0
const check5=async (mode,tag)=>{
 const list=[]
 const pos=await cam()
 for(const name of kinds){
  await choose(name);sameCam(await cam(),pos)
  list.push(await ids5())
 }
 const diff=list.slice(1).map(a=>[list[0].filter(b=>!a.includes(b)),a.filter(b=>!list[0].includes(b))])
 if(diff.flat(2).length)problems5.push([tag,mode,Math.round(pos[2]*1e4)/1e4,list.map(a=>a.length),diff.flat(2)[0]])
 total5++
 return list[0].length
}
for(const area of ['harbour','trade','mv','method','oil','chain','compute']){
 await opt('Detail','Automatic')
 if((await snap()).surface!=='atlas'){await click('Return to overview');await settle()}
 await enter5(area);await choose('Terrain');await opt('Detail','Maximum')
 if(area==='harbour'){
  const source=sky.locator('button[data-frame="audit"][data-pick="source"]')
  assert.equal(await source.count(),1)
  await source.first().press('Space')
  await frame(p)
 }
 const counts=[]
 counts.push(await check5('Maximum',area))
 await click('Zoom out')
 counts.push(await check5('Maximum -1',area))
 if(area==='harbour'){
  const names=await sky.locator('button[data-pick][tabindex="0"]').evaluateAll(nodes=>nodes.map(b=>b.dataset.frame+'/'+b.dataset.pick))
  assert.equal(names.length,10)
  assert(names.includes('regional/r9'))
  await check('Harbour Maximum one step out',names)
 }
 await opt('Detail','Hold')
 counts.push(await check5('Hold -1',area))
 await click('Zoom out')
 counts.push(await check5('Hold -2',area))
 await opt('Detail','Minimal')
 counts.push(await check5('Minimal -2',area))
 await opt('Detail','Automatic')
 counts.push(await check5('Automatic -2',area))
 console.log(area,counts)
}
await check('Differences in selectable places at '+total5+' cameras and modes',problems5)
assert.equal(problems5.length,0)
assert.deepEqual(problems,[])
console.log('No external requests or page errors')
await ctx.close()
} finally { await browser.close() }
