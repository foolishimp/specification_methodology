import{chromium}from'playwright';import{resolve}from'node:path';import{pathToFileURL}from'node:url';import assert from'node:assert/strict';
const url=pathToFileURL(resolve('dist/multiverse-lab/navigation-calculus-3/index.html')).href, root='./', browser=await chromium.launch()
try{
const openPage=async (width=1380,height=865,opts={})=>{let ctx=await browser.newContext({offline:true,viewport:{width,height},...opts});let p=await ctx.newPage();p.setDefaultTimeout(3500);let problems=[];p.on('pageerror',e=>problems.push(e.message));p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))problems.push(r.url())});await p.goto(url);await p.waitForSelector('.sky');await p.evaluate(()=>document.fonts.ready);return {p,ctx,problems}};const center=r=>({x:r.x+r.width/2,y:r.y+r.height/2}); const point=async loc=>center(await loc.boundingBox());const frame=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const pause=ms=>new Promise(r=>setTimeout(r,ms));const title=p=>p.locator('h1').innerText();
const {p,ctx,problems}=await openPage(1440,900), cdp=await ctx.newCDPSession(p)
const sky=p.locator('.sky')
const pt=await point(sky.locator('[data-pick="harbour"]'))
const origin=await point(sky)
const x=Math.round(pt.x), y=Math.round(pt.y),offset=[x-origin.x,y-origin.y]
await p.mouse.move(x,y)
await p.evaluate(()=>{window.pinchInfo=[];document.addEventListener('wheel',e=>window.pinchInfo.push([e.isTrusted,e.ctrlKey,e.defaultPrevented,e.deltaY]),{passive:true})})
const metrics=()=>sky.evaluate(el=>({camera:el.dataset.camera.split(',').map(Number),surface:el.dataset.surface,viewport:visualViewport.scale,w:innerWidth,d:devicePixelRatio,off:[scrollX,scrollY],wheels:window.pinchInfo.length,uncanceled:window.pinchInfo.filter(e=>!(e[0]&&e[1]&&e[2])).length}))
const initial=await metrics()
console.log('Initial',JSON.stringify(initial))
for(const scaleFactor of [1.65,2.1,1/2.1,1/1.65]){
 await cdp.send('Input.synthesizePinchGesture',{x,y,scaleFactor,relativeSpeed:460,gestureSourceType:'mouse'})
 await pause(145);await frame(p)
 const next=await metrics(),z=next.camera[2],a=initial.camera
 const error=offset.map((v,i)=>Math.abs((a[i]+v/a[2]-next.camera[i])*z-v))
 console.log('Requested',scaleFactor,JSON.stringify(next),'anchor error',JSON.stringify(error))
}
console.log('issues',problems)

}finally {await browser.close()}
