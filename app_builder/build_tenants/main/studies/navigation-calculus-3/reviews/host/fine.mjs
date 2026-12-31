import{chromium}from'playwright';import{resolve}from'node:path';import{pathToFileURL}from'node:url';import assert from'node:assert/strict';
const url=pathToFileURL(resolve('dist/multiverse-lab/navigation-calculus-3/index.html')).href, root='./', browser=await chromium.launch()
try{
const openPage=async (width=1380,height=865,opts={})=>{let ctx=await browser.newContext({offline:true,viewport:{width,height},...opts});let p=await ctx.newPage();p.setDefaultTimeout(3500);let problems=[];p.on('pageerror',e=>problems.push(e.message));p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))problems.push(r.url())});await p.goto(url);await p.waitForSelector('.sky');await p.evaluate(()=>document.fonts.ready);return {p,ctx,problems}};const center=r=>({x:r.x+r.width/2,y:r.y+r.height/2}); const point=async loc=>center(await loc.boundingBox());const frame=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const pause=ms=>new Promise(r=>setTimeout(r,ms));const title=p=>p.locator('h1').innerText();
const read=async sky=>(await sky.getAttribute('data-camera')).split(',').map(Number)
for(const storage of ['allowed','blocked']){
 const {p,ctx,problems}=await openPage(1440,900)
 if(storage==='blocked'){
   await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Unavailable','SecurityError')}}))
   await p.reload();await p.waitForSelector('.sky')
 }
 const sky=p.locator('.sky'), input=p.getByLabel('Scroll input')
 const idle=async()=>{await frame(p);await p.waitForFunction(()=>document.querySelector('.sky')?.dataset?.moving==='no');await frame(p)}
 await input.selectOption('mouse')
 await p.getByRole('button',{name:'List',exact:true}).click()
 await p.getByRole('button',{name:'Map',exact:true}).click()
 await idle(); assert.equal(await input.inputValue(),'mouse')
 const harbour=sky.locator('button[data-pick="harbour"]'), h=await point(harbour)
 await harbour.click()
 await idle(); const start=await read(sky);await p.mouse.move(h.x,h.y)
 for(let i=0;i<12;i++){await p.mouse.wheel(0,-4.000244140625);await frame(p)}
 await idle()
 const after=await read(sky)
 assert.equal(await sky.getAttribute('data-surface'),'harbour')
 const focus=await p.evaluate(()=>document.activeElement.dataset.focus)
 assert.equal(focus,'sky')
 await p.keyboard.press('ArrowRight');await idle()
 const key=await read(sky)
 await p.keyboard.press('Equal');await idle();const big=await read(sky)
 assert.ok((key[0]-after[0])*key[2]>55&&big[2]/key[2]>1.19)
 await p.reload();await idle();const mode=await input.inputValue()
 assert.equal(mode,storage==='blocked'?'auto':'mouse')
 await input.selectOption('mouse')
 await input.focus()
 await p.mouse.move(h.x,h.y)
 for(let i=0;i<12;i++){await p.mouse.wheel(0,-4.000244140625);await frame(p)}
 await idle()
 assert.equal(await sky.getAttribute('data-surface'),'harbour')
 assert.ok(await input.evaluate(el=>el===document.activeElement))
 console.log(storage,{modeOnReload:mode,effectiveZoom:after[2]/start[2],focusAfterCrossing:focus,rightPixels:(key[0]-after[0])*key[2],plusRatio:big[2]/key[2],selectorStillFocused:true,problems})
 assert.deepEqual(problems,[])
 await ctx.close()
}

}finally {await browser.close()}
