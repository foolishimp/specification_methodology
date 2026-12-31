// Reviewer probe: renderer interchange on the frozen offline page. Read-only on the subject.
import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { pathToFileURL, fileURLToPath } from 'node:url'
import path from 'node:path'

const here=path.dirname(fileURLToPath(import.meta.url))
const dist=path.join(here,'../dist/multiverse-lab/navigation-calculus-5')
const html=await readFile(path.join(dist,'index.html'))
console.log('index.html sha256',createHash('sha256').update(html).digest('hex'))
const d=JSON.parse(await readFile(path.join(dist,'dataset.json'),'utf8'))
console.log('dataset keys',Object.keys(d),'nodes',Object.keys(d.nodes).length)
const out=[]
const note=(label,value)=>{out.push([label,value]);console.log('##',label,typeof value==='string'?value:JSON.stringify(value))}
const drawings=['Terrain','Process','Operations']
const browser=await chromium.launch()
try{
  const ctx=await browser.newContext({offline:true,viewport:{width:1440,height:900},reducedMotion:'no-preference'})
  const p=await ctx.newPage()
  p.setDefaultTimeout(5000)
  const issues=[]
  p.on('pageerror',e=>issues.push('pageerror '+e.message))
  p.on('console',m=>{if(m.type()==='error')issues.push('console '+m.text())})
  p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('data:'))issues.push('request '+r.url())})
  const sky=p.locator('.sky')
  const settled=async()=>{await p.waitForFunction(()=>!document.querySelector('.sky[data-moving="yes"]'));await p.waitForTimeout(60);await p.waitForFunction(()=>!document.querySelector('.sky[data-moving="yes"]'))}
  const btn=name=>(name==='Back'?p.locator('nav'):p).getByRole('button',{name,exact:true})
  const click=async name=>{await btn(name).click();await settled()}
  const field=async(name,value)=>{await p.getByRole('combobox',{name,exact:true}).selectOption(value);await settled()}
  const group=p.getByRole('group',{name:'Canvas renderer'})
  const draw=async name=>{await group.getByRole('button',{name,exact:true}).click();await settled()}
  const snap=()=>p.evaluate(()=>{
    const sky=document.querySelector('.sky')
    const sites=[...sky.querySelectorAll('button[data-pick]')].map(b=>{
      const r=b.getBoundingClientRect()
      return {id:b.dataset.frame+'/'+b.dataset.pick,cx:Math.round(r.x+r.width/2),cy:Math.round(r.y+r.height/2),
        label:b.getAttribute('aria-label'),desc:b.getAttribute('aria-description'),selected:b.classList.contains('selected'),pressed:b.getAttribute('aria-pressed'),tab:b.tabIndex,text:b.innerText.replace(/\s+/g,' ').trim()}
    })
    return {camera:sky.dataset.camera,surface:sky.dataset.surface,renderer:document.querySelector('.board').dataset.renderer,
      h1:document.querySelector('h1')?.innerText,sites,
      crumbs:[...document.querySelectorAll('nav [aria-current], nav li')].map(e=>e.innerText).join('>'),
      focus:document.activeElement?.getAttribute('aria-label')||document.activeElement?.tagName}
  })
  const storage=()=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])))
  // Compare a place across the three drawings from wherever we are now.
  async function compare(label){
    const shots={}
    for(const name of drawings){await draw(name);shots[name]=await snap()}
    const base=shots.Terrain,diff=[]
    for(const name of drawings.slice(1)){
      const s=shots[name]
      if(s.camera!==base.camera)diff.push(name+' camera '+s.camera+' vs '+base.camera)
      if(s.surface!==base.surface)diff.push(name+' surface')
      if(s.h1!==base.h1)diff.push(name+' h1 '+s.h1+' vs '+base.h1)
      const a=new Map(base.sites.map(x=>[x.id,x])),b=new Map(s.sites.map(x=>[x.id,x]))
      const missing=[...a.keys()].filter(k=>!b.has(k)),extra=[...b.keys()].filter(k=>!a.has(k))
      if(missing.length)diff.push(name+' missing '+missing.length+': '+missing.slice(0,6).join(' '))
      if(extra.length)diff.push(name+' extra '+extra.length+': '+extra.slice(0,6).join(' '))
      let moved=0,relabel=0
      for(const [k,x] of a){const y=b.get(k);if(!y)continue
        if(Math.abs(x.cx-y.cx)>1||Math.abs(x.cy-y.cy)>1)moved++
        if(x.label!==y.label)relabel++}
      if(moved)diff.push(name+' centres moved '+moved)
      if(relabel)diff.push(name+' relabelled '+relabel)
      const sa=base.sites.filter(x=>x.selected).map(x=>x.id).join(),sb=s.sites.filter(x=>x.selected).map(x=>x.id).join()
      if(sa!==sb)diff.push(name+' selected "'+sb+'" vs "'+sa+'"')
    }
    note(label,{camera:base.camera,surface:base.surface,counts:drawings.map(n=>shots[n].sites.length),selected:base.sites.filter(x=>x.selected).map(x=>x.id),diff})
    return shots
  }

  await p.goto(pathToFileURL(path.join(dist,'index.html')).href)
  await p.evaluate(()=>document.fonts.ready)
  await settled()
  const start=await snap()
  note('start',{renderer:start.renderer,camera:start.camera,worlds:start.sites.map(s=>s.id+' '+s.label),motion:await p.getByLabel('Camera motion').inputValue()})

  // P1 seven worlds, Automatic detail, Smooth motion.
  const overview=await compare('overview')
  await draw('Terrain')
  for(const w of start.sites){
    const pick=w.id.split('/')[1]
    await sky.locator('button[data-pick="'+pick+'"]').press('Enter')
    await settled()
    const shots=await compare('world '+pick)
    // readings shown per drawing in Structure
    note('world '+pick+' Operations readings',shots.Operations.sites.slice(0,40).filter(s=>s.desc).map(s=>s.id.split('/')[1]+': '+s.desc+' || '+s.text).slice(0,5))
    note('world '+pick+' Terrain/Process desc count',[shots.Terrain.sites.filter(s=>s.desc).length,shots.Process.sites.filter(s=>s.desc).length,shots.Operations.sites.filter(s=>s.desc).length])
    // Process arrows against stored links
    await draw('Process')
    const bindings=await sky.locator('.binding').evaluateAll(g=>g.map(e=>[e.dataset.from,e.dataset.to,e.dataset.kind]))
    const surface=d.nodes[shots.Terrain.surface]
    const places=new Map((surface?.children??[]).map(c=>[c.id,c.ref]))
    let bad=[]
    for(const [a,b,kind] of bindings){
      const from=d.nodes[places.get(a)],to=places.get(b)
      const ok=from?.links?.some(l=>l.to===to&&l.kind===kind)
      if(!ok)bad.push([a,b,kind,!!from?.links?.some(l=>l.to===to),!!d.nodes[to]?.links?.some(l=>l.to===places.get(a))])
    }
    const expected=[...places].flatMap(([a,ref])=>(d.nodes[ref]?.links??[]).filter(l=>[...places.values()].includes(l.to)&&l.to!==ref).map(l=>a+'>'+l.to+':'+l.kind))
    note('world '+pick+' Process bindings',{drawn:bindings.length,storedLocal:expected.length,mismatched:bad})
    await draw('Terrain')
    await click('Back')
    const back=await snap()
    if(back.surface!==start.surface||back.camera!==start.camera)note('world '+pick+' BACK DIFF',{surface:back.surface,camera:back.camera})
  }

  // P3 switch renderer mid-flight under Smooth motion; compare arrival with an unswitched trip.
  await draw('Terrain')
  await sky.locator('button[data-pick="harbour"]').press('Enter')
  await settled()
  const plain=await snap()
  await click('Back')
  await sky.locator('button[data-pick="harbour"]').press('Enter')
  const moving=await sky.getAttribute('data-moving')
  await group.getByRole('button',{name:'Process',exact:true}).click()
  const moving2=await sky.getAttribute('data-moving')
  await group.getByRole('button',{name:'Operations',exact:true}).click()
  await settled()
  const flown=await snap()
  note('mid-flight switch',{movingAtSwitch:[moving,moving2],plain:[plain.surface,plain.camera],flown:[flown.surface,flown.camera,flown.renderer],same:plain.camera===flown.camera&&plain.surface===flown.surface,focus:flown.focus})
  await click('Back')
  const home=await snap()
  note('back after mid-flight',{surface:home.surface,camera:home.camera,sameAsStart:home.camera===start.camera,selected:home.sites.filter(s=>s.selected).map(s=>s.id),renderer:home.renderer})

  // P2 investigation: terminal, Faster trial, Evidence overlay, select a place, then vary detail and zoom and switch.
  await draw('Terrain')
  await p.locator('button.search').click()
  await p.getByRole('searchbox').fill('terminal')
  await p.locator('.results button').filter({has:p.locator('small').filter({hasText:'terminal ·'})}).first().click()
  await settled()
  await click('Faster')
  await field('Overlay','Evidence')
  const inv=await snap()
  note('investigation start',{surface:inv.surface,h1:inv.h1,selected:inv.sites.filter(s=>s.selected).map(s=>s.id),sites:inv.sites.map(s=>s.id.split('/')[1])})
  const first=inv.sites.find(s=>!s.selected&&s.id.startsWith(inv.surface+'/'))??inv.sites[0]
  await sky.locator('button[data-frame="'+first.id.split('/')[0]+'"][data-pick="'+first.id.split('/')[1]+'"]').click()
  await settled()
  const before=await storage()
  const panel=()=>p.evaluate(()=>document.querySelector('aside')?.innerText)
  const panelBefore=await panel()
  for(const detail of ['Automatic','Maximum','Minimal']){
    await field('Detail',detail)
    for(let z=0;z<4;z++){
      const shots=await compare('investigate '+detail+' zoomout×'+z)
      const descs=drawings.map(n=>shots[n].sites.filter(s=>s.selected).map(s=>s.desc).join('|'))
      if(new Set(descs).size>1)note('  selected reading differs',descs)
      const all=drawings.map(n=>new Map(shots[n].sites.map(s=>[s.id,s.desc])))
      let differing=0;for(const [k,v] of all[0])for(const m of all.slice(1))if(m.has(k)&&m.get(k)!==v)differing++
      if(differing)note('  readings differing under Evidence',differing)
      await draw('Terrain')
      await click('Zoom out')
    }
    await click('Fit map')
  }
  await field('Detail','Automatic')
  await click('Fit map')
  const after=await storage()
  const changed=[...new Set([...Object.keys(before),...Object.keys(after)])].filter(k=>before[k]!==after[k])
  note('storage keys changed during switching/zoom/detail',changed)
  note('inspector text unchanged across investigation',panelBefore===await panel())

  // P5 Operations is static: no ticking values, no running animations while idle.
  await draw('Operations')
  await field('Overlay','Structure')
  const t0=await p.evaluate(()=>document.querySelector('.sky').innerText)
  const anim0=await p.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').map(a=>(a.animationName||a.transitionProperty||'anim')+'@'+(a.effect?.target?.className?.baseVal??a.effect?.target?.className)))
  await p.waitForTimeout(2500)
  const t1=await p.evaluate(()=>document.querySelector('.sky').innerText)
  note('Operations idle 2.5s',{textStable:t0===t1,runningAnimations:anim0,hint:await p.locator('.hint').innerText()})
  // Only the presentation key changes on a pure renderer switch.
  const s0=await storage()
  await draw('Process');await draw('Terrain');await draw('Operations')
  const s1=await storage()
  note('pure switch storage diff',Object.keys(s1).filter(k=>s0[k]!==s1[k]))
  await draw('Process')
  const s2=await storage()
  note('switch to Process storage diff',Object.keys(s2).filter(k=>s1[k]!==s2[k]))
  note('page issues',issues)
}catch(e){
  console.log('PROBE ERROR',e.stack)
}finally{
  await browser.close()
}
