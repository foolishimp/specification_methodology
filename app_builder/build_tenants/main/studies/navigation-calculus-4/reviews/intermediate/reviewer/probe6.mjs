// Reviewer probe 6 (recheck): Hold, selecting compact symbols across worlds. Does a selection change what is drawn?
import {chromium} from 'playwright'
const url=new URL('../dist/multiverse-lab/navigation-calculus-4/index.html',import.meta.url).href
const browser=await chromium.launch()
const ctx=await browser.newContext({offline:true,viewport:{width:1440,height:900}})
const page=await ctx.newPage()
page.setDefaultTimeout(4000)
const sky=page.locator('.sky')
const detail=page.getByRole('combobox',{name:'Detail',exact:true})
const idle=async()=>{await page.locator('.sky[data-moving="no"]').waitFor();await page.waitForTimeout(60)}
const cam=async()=>(await sky.getAttribute('data-camera')).split(',').map(Number)
const close=(a,b)=>a.every((x,i)=>Math.abs(x-b[i])<=1e-9*Math.max(1,Math.abs(x)))
const snap=()=>page.evaluate(()=>{
  const sky=document.querySelector('.sky'),R=sky.getBoundingClientRect()
  const sites=[...sky.querySelectorAll('button.site')].map(n=>{const b=n.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2
    return {id:n.dataset.frame+'/'+n.dataset.pick,micro:n.classList.contains('micro'),label:n.getAttribute('aria-label'),desc:n.getAttribute('aria-description')||'',x,y,
      ok:x>R.left&&x<R.right&&y>R.top&&y<R.bottom&&n.contains(document.elementFromPoint(x,y))}})
  const w=sky.querySelector('.weave')
  return {sites,stats:w?{...w.dataset}:null,surface:sky.dataset.surface,summary:sky.querySelector('.summary')?.innerText.replace(/\s+/g,' ')||'',
    labels:[...sky.querySelectorAll('.districtLabel')].map(l=>l.innerText).join(',')}
})
for(const [pick,overlay,steps] of [['chain','Structure',1],['trade','Evidence',3]]){
  await page.goto(url);await page.evaluate(()=>localStorage.clear());await page.reload();await idle()
  await page.getByRole('combobox',{name:'Overlay',exact:true}).selectOption(overlay);await idle()
  const t=await sky.locator('button[data-pick="'+pick+'"]').first().boundingBox()
  await sky.locator('button[data-pick="'+pick+'"]').first().press('Enter');await idle()
  await detail.selectOption('Hold');await page.getByRole('button',{name:'Return to overview',exact:true}).click();await idle()
  await page.mouse.move(t.x+t.width/2,t.y+t.height/2)
  for(let i=0;i<steps;i++){await page.mouse.wheel(0,-100);await page.waitForTimeout(140);await idle()}
  const s0=await snap(),c0=await cam()
  const ids=s=>s.sites.map(x=>x.id+(x.micro?'*':'')).sort().join(' ')
  console.log('START Hold · '+pick+' · '+overlay+' · surface '+s0.surface+' · '+JSON.stringify(s0.stats)+' · compact '+s0.sites.filter(x=>x.micro).length+' full '+s0.sites.filter(x=>!x.micro).length)
  const usable=s0.sites.filter(x=>x.micro&&x.ok)
  const byFrame=new Map();for(const u of usable)if(!byFrame.has(u.id.split('/')[0]))byFrame.set(u.id.split('/')[0],u)
  for(const s of [...byFrame.values()].slice(0,5)){
    await page.mouse.click(s.x,s.y);await idle()
    const s1=await snap(),h1=await page.locator('aside h1').innerText()
    const ans=overlay==='Structure'?'':await page.locator('aside .answer .result').evaluate(n=>[...n.children].map(c=>c.textContent).join(' · '))
    const sameDraw=ids(s1)===ids(s0)&&JSON.stringify(s1.stats)===JSON.stringify(s0.stats)
    console.log((s.label.replace(/^Operation · /,'')===h1&&(overlay==='Structure'||ans===s.desc)&&close(await cam(),c0)&&sameDraw?'PASS ':'FAIL ')+'click '+s.id+' "'+s.label+'" → inspector "'+h1+'"'+(ans?' · '+ans:'')+' · surface '+s1.surface+' · camera same '+close(await cam(),c0)+' · same symbols and counts '+sameDraw+(s1.summary?' · summary: '+s1.summary:''))
    if(!sameDraw){
      const a=new Set(ids(s0).split(' ')),b=new Set(ids(s1).split(' '))
      console.log('   lost: '+[...a].filter(x=>!b.has(x)).slice(0,8).join(' ')+' · gained: '+[...b].filter(x=>!a.has(x)).slice(0,8).join(' ')+' · stats '+JSON.stringify(s1.stats))
    }
  }
  const k=(await snap()).sites.find(x=>x.micro&&x.ok)
  if(k){
    const [f,p]=k.id.split('/')
    await sky.locator('button.site.micro[data-frame="'+f+'"][data-pick="'+p+'"]').first().focus()
    await page.keyboard.press('Space');await idle()
    const h1=await page.locator('aside h1').innerText()
    console.log((h1===k.label.replace(/^Operation · /,'')?'PASS ':'FAIL ')+'keyboard Space on '+k.id+' → "'+h1+'"')
  }
}
await browser.close()
