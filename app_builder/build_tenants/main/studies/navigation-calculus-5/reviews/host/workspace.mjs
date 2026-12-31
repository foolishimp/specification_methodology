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

await choose('Operations')
await walk5()
await pin5()
assert.equal(await reading.count(),1)
await expect5(reading,/R7 · audit/)
await expect5(reading,/30 kWh/)
await expect5(reading,/12:06:00/)
await expect5(reading,/Simulated/)
await reading.locator('summary').click()
await expect5(reading,/harbour.*regional.*audit-copy/i)
await reading.locator('summary').click()
const first=await reading.innerText()
await pull5('pins','.hHandle',140,96)
await ensure5('pins',{dock:'Float',x:140,y:96})
await pull5('pins','.hGrip',48,36)
await click('Collapse Observations');await ensure5('pins',{fold:true});await click('Expand Observations')
const area=await rect(pinned)
const memo=(await personal()).current.panes.pins
await go5('trade')
await choose('Process')
assert.equal(await reading.innerText(),first)
assert.deepEqual(await rect(pinned),area)
await enter5('g7')
await opt('Settlement case','later')
const g7=await stateFor()
await choose('Terrain')
assert.equal(await reading.innerText(),first)
await click('Visit place');await settle()
assert.deepEqual(await selected(),[['regional','audit-copy']])
assert.deepEqual((await stateFor()).v.cases,g7.v.cases)
await back5()
assert.deepEqual(await stateFor(),g7)
console.log('Pin preserved across renderers, G7 settlement trial preserved on Visit place and Back')
await go5('mv')
await choose('Process')
await free5()
await refresh()
assert.equal((await snap()).surface,'atlas')
assert.equal(await p.locator('.board').getAttribute('data-renderer'),'Process')
assert.deepEqual((await personal()).current.panes.pins,memo)
assert.equal(await reading.innerText(),first)
console.log('Reload retains panel and observation independently of the current view')
await click('Places and dataset');await click('Resume saved place');await settle()
assert.equal((await snap()).surface,'g7')
assert.equal(await reading.innerText(),first)
await click('Visit place');await settle();await click('Faster')
assert.equal(await reading.innerText(),first)
await pin5()
assert.equal(await reading.count(),2)
await expect5(reading.first(),/Hypothetical.*Faster/s)
assert.equal(await reading.last().innerText(),first)
await by('terminal-copy').press('Space');await frame(p);await pin5()
assert.equal(await reading.count(),3)
await expect5(reading.first(),/R7 · terminal/)
await reading.first().getByRole('button',{name:/Remove observation/}).click()
assert.equal(await reading.count(),2)
await reading.last().getByRole('button',{name:'Visit place'}).click();await settle()
assert.equal((await selected())[0][1],'audit-copy')
assert.equal((await stateFor()).v.cases['handover@1'].scenario,'fast')
console.log('Separate occurrence and trial snapshots with selective removal and original pin visit keeping latest trial')

await hud()
await save5('Monitor side by side')
const a5=(await personal()).current
await click('Done')
await dock5('Observations','Right','224,205')
await ensure5('pins',{dock:'Right',w:224,h:205})
await show5('Minimap')
await show5('Location')
await show5('Activity')
await show5('Copilot')
await expect5(pane('crew'),/disconnected/)
assert.equal(await pane('crew').locator('.hBody button, input, textarea').count(),0)
await expect5(pane('activity'),/Pinned/)
await expect5(pane('location'),/Regional energy/)
await hud()
await save5('Check the route')
const b5=(await personal()).current
assert.equal((await personal()).layouts.length,2)
await click('Done')
await check('Five visible instruments',await free5())
const atR=await stateFor()
await recall5('Monitor side by side')
assert.deepEqual((await personal()).current,a5)
assert.deepEqual(await stateFor(),atR)
await recall5('Check the route')
assert.deepEqual((await personal()).current,b5)
assert.deepEqual(await stateFor(),atR)
await size5(390,844)
for(const id of ['pins','location','mini','activity','crew']){
 await opt('Visible instrument',id)
 assert(await pane(id).isVisible(),id)
 await noFlow()
}
await opt('Visible instrument','location')
await click('Parent');await settle()
assert.equal((await snap()).surface,'harbour')
await click('Go back');await settle()
assert.equal((await snap()).surface,'regional')
await size5(1440,900)
await hud()
await click('Reset HUD');await click('Done')
assert.equal((await personal()).pins.length,2)
assert.equal((await personal()).layouts.length,2)
await recall5('Check the route')
await check('Layout recovered',await free5())
console.log('Two named layouts, keyboard sizes, independent panels, narrow tray, location and reachable reset verified')

assert.deepEqual(problems,[])
console.log('No external requests or page errors')
await ctx.close()
} finally { await browser.close() }
