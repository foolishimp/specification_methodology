import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const url=pathToFileURL(resolve('dist/multiverse-lab/navigation-calculus-4/index.html')).href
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
const state=()=>sky.evaluate(el=>{
 const covered=[...el.querySelectorAll('button.site')].filter(node=>{const b=node.getBoundingClientRect(),other=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)
 return !!other?.closest('.miniDock')}).map(node=>node.getAttribute('aria-label'))
 return {area:el.dataset.surface,expanded:document.querySelector('.miniToggle').getAttribute('aria-expanded'),covered}
})
const open=async()=>assert.equal((await state()).expanded,'true')
const closed=async()=>assert.equal((await state()).expanded,'false')
for(const mode of ['Hold','Maximum']){
 await p.reload();await sky.waitFor();await frame(p)
 const base=await cam(),anchor=await point(by("chain"))
 if(mode==='Hold')await keyEnter("chain")
 await opt("Detail",mode); await click("Return to overview")
 await wheel(anchor.x,anchor.y,-100);await pause(250);await frame(p)
 const trigger=mode==='Hold'?sky.locator('button.site.micro[data-frame="compute"]').first():sky.locator('button.site.micro').first()
 const baseline=await cam()
 const k=baseline[2]/base[2]
 assert.ok(k>1.2&&k<1.5)
 await closed();await trigger.click();await frame(p)
 sameCam(baseline,await cam())
 const after=await state()
 await check(mode+' shallow selection, automatic minimap',{k,...after})
 assert.notEqual(after.area,'atlas')
 if(mode==='Hold')assert.equal(after.area,'compute')
 assert.equal(after.expanded,'false');assert.deepEqual(after.covered,[])
 await click('Minimap');await open()
 const manual=await state()
 await check(mode+' explicitly open',manual)
 sameCam(baseline,await cam())
 await choice('Minimap scope').selectOption('[]');await frame(p)
 await click('Minimap');await closed()
 assert.deepEqual((await state()).covered,[])
 sameCam(baseline,await cam())
 await opt('Detail','Automatic');await click('Return to overview')
 await keyEnter('harbour');await keyEnter('terminal');await closed()
 await click('Minimap');await open()
 assert.equal(await choice('Minimap scope').inputValue(),'[]')
 await check(mode+' explicit setting and pin after travelling',await state())
}
await p.reload();await sky.waitFor();await frame(p)
await closed()
await keyEnter('harbour');await open();await keyEnter('terminal');await open()
await check('Automatic at depth',await state())
await click('Return to overview');await closed()
await check('Automatic at overview',await state())
assert.deepEqual(problems,[])
console.log('No external requests or page errors')
await ctx.close()
} finally { await browser.close() }
