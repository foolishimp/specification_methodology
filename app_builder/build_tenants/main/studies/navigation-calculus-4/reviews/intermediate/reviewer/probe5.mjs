// Reviewer probe 5 (recheck): what covers a reading badge under Hold + Evidence, and selection of compact symbols mid-ladder.
import {chromium} from 'playwright'
const url=new URL('../dist/multiverse-lab/navigation-calculus-4/index.html',import.meta.url).href
const browser=await chromium.launch()
const ctx=await browser.newContext({offline:true,viewport:{width:1440,height:900}})
const page=await ctx.newPage()
page.setDefaultTimeout(4000)
const sky=page.locator('.sky')
const button=name=>page.getByRole('button',{name,exact:true})
const detail=page.getByRole('combobox',{name:'Detail',exact:true})
const idle=async()=>{await page.locator('.sky[data-moving="no"]').waitFor();await page.waitForTimeout(50)}
const cam=async()=>(await sky.getAttribute('data-camera')).split(',').map(Number)
const close=(a,b)=>a.every((x,i)=>Math.abs(x-b[i])<=1e-9*Math.max(1,Math.abs(x)))
const start=async(pick,name,overlay,mode)=>{
  await page.goto(url);await page.evaluate(()=>localStorage.clear());await page.reload();await idle()
  await page.getByRole('combobox',{name:'Overlay',exact:true}).selectOption(overlay);await idle()
  const t=await sky.locator('button[data-pick="'+pick+'"]').first().boundingBox()
  if(mode==='Maximum')await detail.selectOption('Maximum')
  if(mode==='Custom'){await button('Areas').click();await button('Focus '+name).click()}
  if(mode==='Hold'){
    await sky.locator('button[data-pick="'+pick+'"]').first().press('Enter');await idle()
    await detail.selectOption('Hold');await button('Return to overview').click()
  }
  await idle()
  await page.mouse.move(t.x+t.width/2,t.y+t.height/2)
}
const wheel=async()=>{await page.mouse.wheel(0,-100);await page.waitForTimeout(140);await idle()}
const badges=()=>page.evaluate(()=>{
  const sky=document.querySelector('.sky'),R=sky.getBoundingClientRect()
  const rect=n=>{const b=n.getBoundingClientRect();return [b.left,b.top,b.right,b.bottom].map(Math.round)}
  const cut=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]))
  const labels=[...sky.querySelectorAll('.districtLabel')]
  return [...sky.querySelectorAll('button.site .badge.tagged')].map(badge=>{
    const site=badge.closest('button'),b=rect(badge),x=(b[0]+b[2])/2,y=(b[1]+b[3])/2
    const top=x>R.left&&x<R.right&&y>R.top&&y<R.bottom?document.elementFromPoint(x,y):null
    const area=(b[2]-b[0])*(b[3]-b[1])
    const over=labels.map(l=>({text:l.innerText,share:cut(b,rect(l))/area})).filter(o=>o.share>0)
    return {site:site.dataset.frame+'/'+site.dataset.pick,name:site.getAttribute('aria-label'),badge:b,text:badge.innerText.replace(/\s+/g,' '),
      covered:!!top&&!site.contains(top),by:top&&!site.contains(top)?(top.closest('button,div')?.className||top.tagName)+' "'+(top.closest('button')?.getAttribute('aria-label')||top.closest('button')?.innerText||'').slice(0,40)+'"':'',
      inSky:!!top&&sky.contains(top),siteBox:rect(site),siteClass:site.className,labelOverlap:over}
  }).filter(o=>o.covered||o.labelOverlap.length)
})
for(const [pick,name] of [['trade','Trading desk'],['harbour','Harbour Works']])for(const mode of ['Hold','Maximum','Custom']){
  await start(pick,name,'Evidence',mode)
  const seen=[]
  for(let step=0;step<=11;step++){
    if(step)await wheel()
    for(const o of await badges())seen.push({step,...o})
  }
  console.log((seen.length?'OBSERVED ':'CLEAR ')+mode+' · '+name+' · Evidence · reading badges covered or overlapped by a heading: '+seen.length)
  for(const o of seen.slice(0,6))console.log('  ',JSON.stringify(o))
}
// Selection at the step with compact symbols
for(const [pick,name,overlay,mode,steps] of [['trade','Trading desk','Evidence','Maximum',5],['harbour','Harbour Works','Evidence','Custom',6],['chain','Capital to crops','Structure','Hold',1],['trade','Trading desk','Evidence','Hold',3]]){
  await start(pick,name,overlay,mode)
  for(let i=0;i<steps;i++)await wheel()
  const micro=await sky.locator('button.site.micro').evaluateAll(nodes=>{
    const R=document.querySelector('.sky').getBoundingClientRect()
    return nodes.map(n=>{const b=n.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2
      return {frame:n.dataset.frame,pick:n.dataset.pick,label:n.getAttribute('aria-label'),desc:n.getAttribute('aria-description')||'',x,y,
        ok:x>R.left&&x<R.right&&y>R.top&&y<R.bottom&&n.contains(document.elementFromPoint(x,y)),glyph:!!n.querySelector('svg'),text:n.innerText.trim()}})
  })
  const usable=micro.filter(m=>m.ok)
  const sample=[usable[0],usable[Math.floor(usable.length/2)],usable.at(-1)].filter(Boolean)
  const bad=[]
  for(const s of sample){
    const before=await cam()
    await page.mouse.click(s.x,s.y);await idle()
    const h1=await page.locator('aside h1').innerText()
    const ans=overlay==='Structure'?'':await page.locator('aside .answer .result').evaluate(n=>[...n.children].map(c=>c.textContent).join(' · '))
    const pressed=await sky.locator('button.site[aria-pressed="true"]').evaluateAll(n=>n.map(x=>x.dataset.frame+'/'+x.dataset.pick))
    if(s.label.replace(/^Operation · /,'')!==h1||(overlay!=='Structure'&&ans!==s.desc)||!close(await cam(),before)||pressed.join()!==s.frame+'/'+s.pick)
      bad.push(JSON.stringify({s,h1,ans,pressed,cam:close(await cam(),before)}))
  }
  const keyed=usable.find(m=>!sample.includes(m))
  let key=''
  if(keyed){
    const loc=sky.locator('button.site.micro[data-frame="'+keyed.frame+'"][data-pick="'+keyed.pick+'"]').first()
    await loc.focus();await page.keyboard.press('Space');await idle()
    key=(await page.locator('aside h1').innerText())===keyed.label.replace(/^Operation · /,'')?'keyboard Space ok':'keyboard Space FAILED for '+keyed.label
  }
  console.log((bad.length||/FAILED/.test(key)||!sample.length?'FAIL ':'PASS ')+mode+' · '+name+' · '+overlay+' · '+micro.length+' compact symbols, '+usable.length+' hit-testable, all with glyph '+micro.every(m=>m.glyph)+', visible text '+micro.filter(m=>m.text).length+' · '+sample.length+' clicked: name, reading, exact placement and camera · '+key+(sample[0]?' · e.g. '+sample[0].label+' → '+sample[0].desc:''))
  for(const b of bad)console.log('  ',b)
}
await browser.close()
