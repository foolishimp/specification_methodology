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
const setName=async (pg,name)=>{await pg.getByRole('button',{name:'My views',exact:true}).click();await pg.getByLabel('View name').fill(name);await pg.getByRole('button',{name:'Save view',exact:true}).click();await pg.getByRole('button',{name:'Close',exact:true}).click()}
const key='multiverse.navigation.study4.views'
const names=async pg=>pg.evaluate(key=>JSON.parse(localStorage.getItem(key))?.items.map(i=>i.name),key)
await setName(p,"A")
const pg=await ctx.newPage()
await pg.goto(url);await pg.waitForSelector('.sky')
await click("My views");await click("Delete view A")
assert.deepEqual(await names(p),['A'])
assert.ok((await p.locator('dialog').innerText()).includes('A'))
await click('Cancel');assert.deepEqual(await names(p),['A'])
await click('Delete view A');await click('Confirm delete')
assert.deepEqual(await names(p),[])
await click('Close')
const button=name=>pg.getByRole('button',{name,exact:true})
await button('My views').click();await pg.getByLabel('View name').fill('B')
await button('Save view').click()
assert.deepEqual(await names(pg),[])
const warning=await pg.locator('dialog [role=status]').first().innerText()
assert.match(warning,/changed|refreshed/i)
console.log('cancel preserved A, confirm removed A; other tab reported',warning)
await button('Save view').click()
assert.deepEqual(await names(pg),['B'])
await pg.close()
const v=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)
v.revision='previous'
await p.evaluate(([key,v])=>localStorage.setItem(key,JSON.stringify(v)),[key,v])
await p.reload();await frame(p);await click('My views')
assert.equal(await btn('Open view B').count(),0)
await check('Stale revision rejected',await p.locator('dialog [role=status]').first().innerText())
await click('Close')
await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('blocked','SecurityError')}}))
await p.reload();await frame(p)
await setName(p,'Memory only')
await click('My views')
assert.equal(await btn('Open view Memory only').count(),1)
await check('Storage unavailable',await p.locator('dialog [role=status]').first().innerText())
await click('Open view Memory only')
await p.reload();await frame(p);await click('My views')
assert.equal(await btn('Open view Memory only').count(),0)
console.log('Session-only view gone after reload')
assert.deepEqual(problems,[])
console.log('No external requests or page errors')
await ctx.close()
} finally { await browser.close() }
