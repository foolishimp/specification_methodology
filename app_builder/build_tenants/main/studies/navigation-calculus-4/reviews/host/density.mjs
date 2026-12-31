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
const choose=mode=>opt('Detail',mode)
const inspect=async(s)=>{
 let val=await sky.evaluate(el=>{
 const r=el.getBoundingClientRect()
 const names=[...el.querySelectorAll('.districtLabel,button.site')]
 const items=names.filter(n=>{const q=n.getBoundingClientRect();return q.y>=r.top&&q.bottom<=r.bottom&&q.x>=r.left&&q.right<=r.right})
 const misses=[],wraps=[],traffic=[]
 for (let item of items){
 const b=item.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2
 const key=item.getAttribute('aria-label')
 if(!item.contains(document.elementFromPoint(x,y)))misses.push(key)
 const plate=item.querySelector('.plate span:nth-child(2)')
 if(plate&&plate.scrollHeight-plate.clientHeight>2)wraps.push(key)
 if(item.matches('.districtLabel')){
  const overlap=items.filter(other=>other!==item).filter(other=>{
   const text=other.querySelector('.plate')||other
   const a=text.getBoundingClientRect()
   return (Math.min(b.right,a.right)-Math.max(b.left,a.left)>3)&&(Math.min(b.bottom,a.bottom)-Math.max(b.top,a.top)>3)
  })
  if(overlap.length)traffic.push([key,...overlap.map(o=>o.getAttribute('aria-label'))])
 }
 }
 return {hits:items.length,misses,wraps:wraps.length,traffic:traffic.slice(0,3)}
 })
 await check(s,val)
}
await choose('Maximum')
await inspect('overview 100%')
await click('Enter area Harbour Works');await inspect('harbour')
await opt('Overlay','Evidence');await inspect('harbour evidence')
await click('Minimap');await inspect('harbour no locator')
await choose('Automatic');await keyEnter('terminal');await choose('Maximum');await inspect('terminal')
await click('Return to overview')
await click('Enter area Multiverse');await inspect('self')
await click('Return to overview')
await click('Enter area Trading desk');await inspect('trading')
await click('Return to overview')
await click('Enter area Oil & power');await inspect('oil')

assert.deepEqual(problems,[])
console.log('No external requests or page errors')
await ctx.close()
} finally { await browser.close() }
