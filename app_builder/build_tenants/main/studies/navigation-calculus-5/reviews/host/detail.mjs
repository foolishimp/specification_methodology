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
const set=mode=>opt("Detail",mode)
const details=async()=>sky.locator('g.weave').evaluate(g=>{
 const paths=Array.from(g.querySelectorAll('path'))
 const n=x=>(x.getAttribute('d').match(/M/g)??[]).length
 return {regions:Number(g.dataset.expanded),items:paths.slice(2).reduce((s,k)=>s+n(k),0),local:n(paths[1]),crossing:n(paths[0])}
})
const home=await cam()
await set('Maximum')
const high=await details()
await check('Maximum overview',high)
assert.equal(high.regions,151);assert.equal(high.items,761);assert.equal(high.local+high.crossing,1139)
sameCam(home,await cam())
await sky.focus()
for(let i=0;i<5;i++)await press('-')
const far=await cam()
same(far[2]/home[2],.45)
assert.deepEqual(await details(),high)
await check('Maximum still resolves at floor',await details())
await set('Minimal')
const low=await details();assert.equal(low.items,7)
sameCam(far,await cam())
await check('Minimal, same camera',low)
await click('Areas')
await choice('Find a region').fill('Harbour')
await click('Focus Harbour Works')
const focus=await details();assert.equal(focus.items,82)
await check('Focus Harbour',focus)
await click('Areas')
const rule=(x,v)=>opt('Detail for '+x,v)
const search=async x=>{await choice('Find a region').fill(x);await frame(p)}
await search('Trading desk');await rule('Trading desk','Maximum')
await search('Harbour Works');await rule('Harbour Works › Energy terminal','Minimal')
await click('Done')
const custom=await details();assert.ok(custom.items>focus.items&&custom.items<focus.items+61)
await check('Two areas and local exclusion',custom)
await set('Hold')
assert.deepEqual(await details(),custom)
await sky.focus();await press('0')
sameCam(home,await cam())
assert.deepEqual(await details(),custom)
await set('Maximum');assert.deepEqual(await details(),high)
await set('Custom');assert.deepEqual(await details(),custom)
await check('Hold, reset camera and global detour preserve the two interests')
await opt('Overlay','Risk')
await click('Minimap')
await opt('Minimap scope','[]')
const save=async name=>{await click('My views');await choice('View name').fill(name);await click('Save view');await click('Close')}
await save('Two interests')
await set('Automatic');await opt('Overlay','Structure')
await keyEnter('harbour');await keyEnter('terminal')
await opt('Minimap scope','["harbour"]')
await click('Faster')
const read=async()=>{await click('Save place');return p.evaluate(()=>JSON.parse(localStorage.getItem('multiverse.navigation.study5.canvas.private')))}
const a=await read()
assert.ok(JSON.stringify(a.visit.cases).toLowerCase().includes('fast'))
const before=await snap()
await save('Working here')
const openView=async name=>{await click('My views');await click('Open view '+name)}
await openView('Two interests')
assert.equal(await choice('Overlay').inputValue(),'Risk')
assert.equal(await choice('Minimap scope').inputValue(),'[]')
assert.deepEqual(await details(),custom);sameCam(home,await cam())
const b=await read()
assert.deepEqual(a.visit.cases,b.visit.cases);assert.deepEqual(a.positions,b.positions)
await check('View restored. Current trial retained',b.visit.cases)
await p.locator('nav').getByRole('button',{name:'Back',exact:true}).click()
await frame(p)
const back=await snap();sameCam(before.camera,back.camera)
assert.equal(back.surface,before.surface)
assert.equal(await choice('Minimap scope').inputValue(),'["harbour"]')
assert.equal(await choice('Detail').inputValue(),'Automatic');await check('Back camera exact, detail after Back',await choice('Detail').inputValue())
await p.reload();await frame(p)
await openView('Working here')
sameCam(before.camera,await cam());assert.equal((await snap()).surface,'terminal')
const loaded=await read()
assert.deepEqual(loaded.visit.cases,{})
await check('Fresh page reopens route without prior trial')
await openView('Two interests')
assert.deepEqual(await details(),custom)
await check('Custom after page reload',await details())
assert.deepEqual(problems,[])
console.log('No external requests or page errors')
await ctx.close()
} finally { await browser.close() }
