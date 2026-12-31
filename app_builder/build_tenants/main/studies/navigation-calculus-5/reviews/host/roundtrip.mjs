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
const view=p.getByRole('group',{name:'Canvas renderer',exact:true})
const kinds=['Terrain','Process','Operations']
const choose=async name=>{const btnV=view.getByRole('button',{name,exact:true});await btnV.click();await frame(p);assert.equal(await btnV.getAttribute('aria-pressed'),'true')}
const settle=async()=>{await p.waitForFunction(()=>!document.querySelector('.sky[data-moving="yes"]'));await frame(p)}
const find5=async id=>{
 await p.locator('button.search').click()
 const box=p.getByRole('searchbox');await box.fill(id)
 const result=p.locator('.results button').filter({has:p.locator('small').filter({hasText:id+' ·'})})
 await result.first().click();await settle()
}
const back5=async()=>{await p.locator('nav[aria-label=Location]').getByRole('button',{name:'Back',exact:true}).click();await settle()}
const enter5=async id=>{await keyEnter(id);await settle()}
const selected=async()=>await sky.locator('button.site.selected').evaluateAll(els=>els.map(el=>[el.dataset.frame,el.dataset.pick]))
const noFlow=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
const heading=async()=>p.locator('h1').innerText()
const readState=async()=>{
 await click('Save place')
 return p.evaluate(()=>JSON.parse(localStorage.getItem('multiverse.navigation.study5.canvas.private')))
}
const stateFor=async()=>{
 const before=await readState()
 if(!before||!before.visit)throw Error('saved visit unavailable')
 const {focus,scroll,listScroll,...v}=before.visit
 return {v,back:before.back,kept:before.kept,positions:before.positions,cam:await cam(),selection:await selected(),inspected:await heading(),overlay:await choice('Overlay').inputValue(),detail:await choice('Detail').inputValue()}
}

const refresh=async()=>{await p.reload();await p.waitForSelector('.sky');await settle()}
const size5=async (width,height)=>{await p.setViewportSize({width,height});await frame(p);await pause(110);await noFlow()}
const rect=async loc=>{const r=await loc.boundingBox();assert.ok(r);return [r.x,r.y,r.width,r.height].map(Math.round)}
const contained5=async loc=>{
 const [x,y,w,h]=await rect(loc),{width,height}=p.viewportSize()
 assert(x>=-1&&y>=-1&&x+w<=width+1&&y+h<=height+1,JSON.stringify({x,y,w,h,width,height}))
}
const showStorage=async()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).map(([k,s])=>[k,JSON.parse(s)])))
const walk5=async (key='audit-copy',t='360')=>{
 await enter5('harbour');await enter5('regional');await by(key).click()
 await opt('Knowledge time',t)
 assert.equal((await selected())[0][1],key)
}
const go5=async id=>{await click('Return to overview');await settle();await enter5(id)}
const download5=async name=>{
 const [dl]=await Promise.all([p.waitForEvent('download'),click(name)])
 const stream=await dl.createReadStream();const raw=[];for await(const c of stream)raw.push(c)
 const s=Buffer.concat(raw).toString()
 console.log(name,dl.suggestedFilename(),s.length)
 return {s,obj:JSON.parse(s)}
}

const key5='multiverse.navigation.study5.hud'
const personal=async()=>(await showStorage())[key5]
const pane=id=>p.locator('.hPane[data-instrument="'+id+'"]')
const pinned=pane('pins'),reading=pinned.locator('.hReading')
const pin5=async()=>{await click('Pin observation');await settle()}
const expect5=async(loc,pattern)=>assert.match(await loc.innerText(),pattern)
const ensure5=async (id,attrs)=>{
 const actual=(await personal()).current.panes[id]
 for(const [k,v] of Object.entries(attrs))assert.deepEqual(actual[k],v,id+' '+k)
}
const pull5=async(id,selector,dx,dy)=>{
 const loc=pane(id),before=await rect(loc),a=await point(loc.locator(selector))
 
 const prior=await snap()
 await move(a,{x:a.x+dx,y:a.y+dy},'left',14)
 const after=await rect(loc)
 assert.deepEqual(await snap(),prior)
 await contained5(loc);await noFlow()
 if(selector==='.hGrip'){same(after[2]-before[2],dx,1);same(after[3]-before[3],dy,1)}
 else{same(after[0]-before[0],dx,1);same(after[1]-before[1],dy,1)}
 console.log('Pointer',id,selector,[before,after])
}
const free5=async()=>{
 const present=await p.locator('.hPane').all()
 for (const item of present)await contained5(item)
 const all=await p.evaluate(()=>[...document.querySelectorAll('.hPane,.mapTools,.toolbar,.miniDock')].filter(i=>i.getClientRects().length).map(i=>({name:i.dataset.instrument||i.className,...i.getBoundingClientRect().toJSON()})))
 const collisions=[]
 for(let i=0;i<all.length;i++)for(const b of all.slice(i+1)){
  const a=all[i]
  if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)collisions.push([a.name,b.name])
 }
 assert.deepEqual(collisions,[])
 return all.map(r=>r.name)
}

const hud=async()=>{await click('Personal HUD');await p.waitForSelector('.hSettings')}
const show5=async name=>{await hud();await click('Show '+name)}
const save5=async title=>{await choice('HUD layout name').fill(title);await click('Save layout')}
const recall5=async title=>{await hud();await click('Recall layout '+title)}
const dock5=async(name,where,dim)=>{
 await click('Position '+name);await opt(name+' position',where)
 if(dim)await opt(name+' size',dim)
 await click('Done')
}

console.log("Opened",p.url())
await hud();await save5('Quiet');await click('Done')
await walk5()
await choose("Operations")
await pin5()
await expect5(reading,/30 kWh/)
await opt("Knowledge time","300")
assert.match(await by("audit-copy").getAttribute("aria-description"),/Value unknown/)
await expect5(reading,/30 kWh/)
await go5('trade')
await enter5('g7')
await opt('Settlement case','later')
await choose('Process')
await pin5()
await expect5(reading.first(),/4,500/)
await expect5(reading.last(),/30 kWh/)
await go5('mv')
await choose('Terrain')
await show5("Location")
await hud();await save5('With readings');await click('Done')
const pins5=await personal()
await recall5('Quiet')
assert.equal(await reading.count(),0)
await recall5('With readings')
assert.equal(await reading.count(),2)
await click('Save place')
await refresh()
await click('Places and dataset');await click('Resume saved place');await settle()
assert.equal((await snap()).surface,'mv')
await expect5(reading.first(),/4,500/)
await expect5(reading.last(),/30 kWh/)
assert.deepEqual(await personal(),pins5)
await reading.last().getByRole('button',{name:'Visit place'}).click()
await settle()
assert.deepEqual(await selected(),[['regional','audit-copy']])
assert.equal(await choice("Knowledge time").inputValue(),'300')
await back5()
assert.equal((await snap()).surface,'mv')
console.log('Recovered both different-world observations, saved layout, place, trial and return from direct file')

assert.deepEqual(problems,[])
console.log('No external requests or page errors')
await ctx.close()
} finally { await browser.close() }
