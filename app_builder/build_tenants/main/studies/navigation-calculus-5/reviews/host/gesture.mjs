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
async(stage)=>{
const body=`const cdp=await ctx.newCDPSession(p)
const anchor=await point(by('harbour'))
const origin=await point(sky)
const x=Math.round(anchor.x),y=Math.round(anchor.y),offset=[x-origin.x,y-origin.y]
const initial=await cam()
await opt('Detail','Maximum')
await opt('Detail','Hold')
const values=()=>sky.evaluate(e=>({zoom:e.dataset.camera.split(',').map(Number)[2],open:Number(e.querySelector('.weave').dataset.expanded),pageZoom:visualViewport.scale,scroll:[scrollX,scrollY]}))
const here=await values()
assert.equal(here.open,151)
await p.mouse.move(x,y)
await p.evaluate(()=>{window.ctrlWheels=[];document.addEventListener('wheel',e=>window.ctrlWheels.push([e.isTrusted,e.ctrlKey,e.defaultPrevented,e.deltaY]),{passive:true})})
let previous=initial[2]
for(const scaleFactor of [1.65,2.1,1/2.1,1/1.65]){
 await cdp.send('Input.synthesizePinchGesture',{x,y,scaleFactor,relativeSpeed:460,gestureSourceType:'mouse'})
 await pause(180);await frame(p)
 const next=await cam(),z=next[2]
 const error=offset.map((v,i)=>Math.abs((initial[i]+v/initial[2]-next[i])*z-v))
 const state=await values()
 await check('Pinch',{scaleFactor,state,anchorError:error,route:(await snap()).surface})
 assert.ok((z-previous)*(scaleFactor-1)>0);previous=z
 assert.ok(Math.max(...error)<1)
 assert.equal(state.open,151);assert.equal(state.pageZoom,here.pageZoom);assert.deepEqual(state.scroll,here.scroll)
}
const wheels=await p.evaluate(()=>window.ctrlWheels)
assert(wheels.length>0&&wheels.every(w=>w[0]&&w[1]&&w[2]))
await check('Trusted ctrl-wheel events captured by the map',wheels.length)
await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2})
const mix=(x,y,d)=>[1,-1].map((s,i)=>({x:x+s*d,y,id:i+1}))
const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
const lx=Math.round(origin.x),ly=Math.round(origin.y)
const start=await values()
await send('touchStart',mix(lx,ly,46))
for(const d of [58,72,86]){await send('touchMove',mix(lx,ly,d));await frame(p)}
const spread=await values()
for(const d of [72,58,46]){await send('touchMove',mix(lx,ly,d));await frame(p)}
await send('touchEnd',[]);await pause(200)
const folded=await values()
await check('Two touch spread and reverse',{start,spread,folded})
assert.ok(spread.zoom>start.zoom*1.5)
same(folded.zoom,start.zoom,.02)
for(const item of [spread,folded]){assert.equal(item.open,151);assert.equal(item.pageZoom,start.pageZoom);assert.deepEqual(item.scroll,start.scroll)}`
await eval(load('host4test'))(stage,'gesture',1440,{ms:9300,max:610},body)
}
assert.deepEqual(problems,[])
console.log('No external requests or page errors')
await ctx.close()
} finally { await browser.close() }
