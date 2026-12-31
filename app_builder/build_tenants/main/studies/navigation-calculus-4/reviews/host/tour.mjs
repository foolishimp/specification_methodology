import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const url=pathToFileURL(resolve('dist/multiverse-lab/navigation-calculus-4/index.html')).href
const browser=await chromium.launch()
const openPage=async (width=1380,height=865,opts={})=>{let ctx=await browser.newContext({offline:true,viewport:{width,height},...opts});let p=await ctx.newPage();p.setDefaultTimeout(3500);let problems=[];p.on('pageerror',e=>problems.push(e.message));p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))problems.push(r.url())});await p.goto(url);await p.waitForSelector('.sky');await p.evaluate(()=>document.fonts.ready);return {p,ctx,problems}};const center=r=>({x:r.x+r.width/2,y:r.y+r.height/2}); const point=async loc=>center(await loc.boundingBox());const frame=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const pause=ms=>new Promise(r=>setTimeout(r,ms));const title=p=>p.locator('h1').innerText();
try{
const {p,ctx,problems}=await openPage(1440,900,{recordVideo:{dir:'../../../tour-sources',size:{width:1440,height:900}}})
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
const {atlas,lens}=await import('./studies/navigation-calculus-4/geometry.mjs')
const d=JSON.parse((await import('node:fs')).readFileSync('dist/multiverse-lab/navigation-calculus-4/dataset.json'))
const world=atlas(d), area=key=>world.frames.get(JSON.stringify(key))
const mini=btn('Navigate minimap')
const sight=async label=>{await pause(770);await check(label)}
const zoom=async (f,n=27,at=undefined)=>{
 const center=at??(await point(sky))
 await p.mouse.move(center.x,center.y)
 await p.keyboard.down('Control')
 const full=-Math.log(f)/.009
 let last=0
 for(let i=1;i<=n;i++){
  const t=.5-.5*Math.cos(i/n*Math.PI)
  await p.mouse.wheel(0,full*(t-last));last=t
 }
 await p.keyboard.up('Control')
 await frame(p)
}
const slide=async (a,b,n=21,button='middle')=>{
 await p.mouse.move(a.x,a.y);await p.mouse.down({button})
 for(let i=1;i<=n;i++){
   const t=.5-.5*Math.cos(i/n*Math.PI)
   await p.mouse.move(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t)
 }
 await p.mouse.up({button});await frame(p)
}
const interest=async(v)=>{const field=choice('Find a region');await field.fill('');await field.pressSequentially(v,{delay:48})}
await sight('Automatic')
await opt('Detail','Maximum');await sight('Maximum')
await zoom(.57)
await sight('Stand back')
await opt('Detail','Hold')
await zoom(1/.57)
await sight('Hold')
await click('Areas')
await interest('Harbour')
await pause(460)
await opt('Detail for Harbour Works','Maximum')
await interest('Trading')
await opt('Detail for Trading desk','Maximum')
await pause(480)
await click('Done')
await sight('Only these two areas')
await click('My views')
await choice('View name').pressSequentially('Harbour and trade',{delay:54})
await pause(340);await click('Save view');await pause(500);await click('Close')
await pause(300)
await opt('Detail','Automatic')
await pause(560)
await slide(await point(by('harbour')),await point(sky))
await zoom(3.53,32)
await sight('Harbour Works')
await slide(await point(by('terminal')),await point(sky))
await zoom(3.65,36)
await sight('Energy terminal')
if(!await mini.isVisible())await click('Minimap')
const r=await mini.locator('svg').boundingBox()
const coord=f=>{const scope=area(['harbour']),k=lens({w:192,h:133})/scope.span;return {x:center(r).x+(f.x-scope.x)*k*r.width/192,y:center(r).y+(f.y-scope.y)*k*r.height/133}}
await slide(coord(area(['harbour','terminal'])),coord(area(['harbour','audit'])),56,'left')
await sight('Minimap to audit')
assert.equal((await snap()).surface,'audit')
await click('My views');await pause(690)
await click('Open view Harbour and trade')
await pause(410);await sight('Restored')
assert.equal(await choice('Detail').inputValue(),'Custom')
assert.equal((await snap()).surface,'atlas')
await pause(490)
assert.deepEqual(problems,[])
console.log('No external requests or page errors')
await ctx.close()
} finally { await browser.close() }
