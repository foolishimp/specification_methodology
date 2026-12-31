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
const {atlas,lens}=await import('./studies/navigation-calculus-4/geometry.mjs')
const d=JSON.parse((await import('node:fs')).readFileSync('dist/multiverse-lab/navigation-calculus-4/dataset.json'))
const world=atlas(d), area=key=>world.frames.get(JSON.stringify(key))
const plot=btn('Navigate minimap'), pin=choice('Minimap scope')
const visible=async()=>{if(!await plot.isVisible())await click('Minimap')}
const getScope=async()=>JSON.parse(await plot.getAttribute('data-scope'))
const pointFor=async(s,where)=>{
 const r=await plot.locator('svg').boundingBox(),centre=center(r)
 const scale=lens({w:192,h:133})/s.span
 return {x:centre.x+(where.x-s.x)*scale*r.width/192,y:centre.y+(where.y-s.y)*scale*r.height/133}
}
await keyEnter('harbour');await keyEnter('terminal');await visible()
assert.deepEqual(await getScope(),['harbour'])
const here=area(['harbour','terminal']),before=await cam(),scope=area(['harbour']),next=area(['harbour','audit'])
const A=await pointFor(scope,here), B=await pointFor(scope,next)
const m=await plot.locator('svg').boundingBox(), bound=await sky.boundingBox()
const rect=await plot.locator('.windowBox').evaluate(el=>el.getBoundingClientRect().toJSON())
same(rect.width,bound.width*lens({w:192,h:133})/scope.span/before[2]*m.width/192,.16)
same(rect.height,bound.height*lens({w:192,h:133})/scope.span/before[2]*m.height/133,.16)
await check('Auto parent with projected viewport',[await getScope(),rect.width,rect.height])
await p.mouse.move(A.x,A.y);await p.mouse.down()
await p.mouse.move(B.x,B.y,{steps:12})
await frame(p);assert.deepEqual(await getScope(),['harbour'])
await p.mouse.up();await frame(p)
let after=await snap()
await check('One minimap drag',after)
assert.equal(after.surface,'audit')
same(before[2],after.camera[2])
await p.locator('nav').getByRole('button',{name:'Back',exact:true}).click()
await frame(p);sameCam(before,await cam())
await check('One Back, exact starting camera')
await opt('Minimap scope','[]')
const trade=area(['trade'])
const destination=await pointFor(world.root,trade)
await p.mouse.click(destination.x,destination.y);await frame(p)
same(before[2],(await cam())[2])
assert.deepEqual(await getScope(),[])
const target=await cam()
same(target[0],trade.x,world.root.span/100);same(target[1],trade.y,world.root.span/100)
await check('Pinned atlas jump at fixed magnification')
await plot.focus()
await press('Shift+ArrowRight')
assert.ok((await cam())[0]>target[0])
same(before[2],(await cam())[2])
await press('Enter');const centered=await cam();same(centered[0],0);same(centered[1],0)
await check('Keyboard navigation and centre',centered)
await click('Minimap');assert.ok(!await plot.isVisible())
await click('Minimap');assert.deepEqual(await getScope(),[])
await check('Collapsed and reopened with same pin',await getScope())
assert.deepEqual(problems,[])
console.log('No external requests or page errors')
await ctx.close()
} finally { await browser.close() }
