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
const alias1='Harbour Works › Energy terminal › Supply entrance'
const alias2='Harbour Works › Energy audit › Substation record'
const alias3='Harbour Works › Supply › West substation'
const select=async (route,level)=>{
 await click('Areas')
 await choice('Find a region').fill(route)
 await opt('Detail for '+route,level)
 await click('Done')
}
const count=()=>sky.locator('.weave').evaluate(el=>[...el.querySelectorAll('path')].slice(2).map(n=>n.getAttribute('d').split('M').length-1).reduce((a,b)=>a+b,0))
const shape=()=>sky.locator('.weave').evaluate(el=>[...el.querySelectorAll('path')].slice(2).map(n=>n.getAttribute('d')).join(''))
const home=await cam()
await select(alias1,'Maximum');const route1=await shape()
const one=await count()
await check("Terminal interest only",one)
await select(alias2,'Maximum')
const two=await count()
await check("Add audit occurrence",two)
assert.ok(two>one)
await select(alias1,'Inherit')
assert.equal(await count(),one)
const route2=await shape()
assert.notEqual(route1,route2)
await select(alias3,'Maximum')
const three=await count();assert.ok(three>one)
await check("Audit and Supply",three)
await select(alias3,'Inherit')
assert.equal(await shape(),route2)
await opt('Detail','Hold')
await sky.focus();await press('-');await press('-')
assert.equal(await count(),one)
await opt('Detail','Automatic')
await press('Escape')
await sky.focus();await press('0')
await opt('Detail','Custom')
assert.equal(await shape(),route2)
sameCam(home,await cam())
await check("Three paths to one substation produce independent marks",true)
await opt('Detail','Automatic')
await keyEnter('harbour')
const current=await snap()
await opt('Detail','Hold')
const expanded=async()=>Number(await sky.locator('.weave').getAttribute('data-expanded'))
const n=await expanded()
assert.ok(n>2&&n<151)
await sky.focus()
for(let i=0;i<10;i++)await press('-')
const now=await snap()
assert.equal(now.surface,'atlas')
assert.equal(await expanded(),n)
await check("Hold after leaving region",{start:current.surface,finish:now.surface,open:n,marks:await count()})
assert.deepEqual(problems,[])
console.log('No external requests or page errors')
await ctx.close()
} finally { await browser.close() }
