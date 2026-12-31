// Reviewer probe 7 (recheck): Hold, first/middle/last compact symbol by exact frame and pick, then keyboard.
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
  return {surface:sky.dataset.surface,moving:sky.dataset.moving,stats:{...(sky.querySelector('.weave')?.dataset||{})},
    sites:[...sky.querySelectorAll('button.site')].map(n=>{const b=n.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2
      return {frame:n.dataset.frame,pick:n.dataset.pick,micro:n.classList.contains('micro'),label:n.getAttribute('aria-label'),desc:n.getAttribute('aria-description')||'',x,y,tab:n.tabIndex,
        ok:x>R.left&&x<R.right&&y>R.top&&y<R.bottom&&n.contains(document.elementFromPoint(x,y))}})}
})
const key=s=>s.frame+'|'+s.pick+(s.micro?'*':'')
for(const [pick,overlay,steps] of [['chain','Structure',1],['trade','Evidence',3]]){
  await page.goto(url);await page.evaluate(()=>localStorage.clear());await page.reload();await idle()
  await page.getByRole('combobox',{name:'Overlay',exact:true}).selectOption(overlay);await idle()
  const t=await sky.locator('button[data-pick="'+pick+'"]').first().boundingBox()
  await sky.locator('button[data-pick="'+pick+'"]').first().press('Enter');await idle()
  await detail.selectOption('Hold');await page.getByRole('button',{name:'Return to overview',exact:true}).click();await idle()
  await page.mouse.move(t.x+t.width/2,t.y+t.height/2)
  for(let i=0;i<steps;i++){await page.mouse.wheel(0,-100);await page.waitForTimeout(140);await idle()}
  const s0=await snap(),c0=await cam(),all0=s0.sites.map(key).sort().join(' ')
  const usable=s0.sites.filter(x=>x.micro&&x.ok)
  for(const s of [usable[0],usable[Math.floor(usable.length/2)],usable.at(-1)]){
    await page.mouse.click(s.x,s.y);await idle()
    const s1=await snap(),h1=await page.locator('aside h1').innerText()
    const ans=overlay==='Structure'?'':await page.locator('aside .answer .result').evaluate(n=>[...n.children].map(c=>c.textContent).join(' · '))
    const same=s1.sites.map(key).sort().join(' ')===all0&&JSON.stringify(s1.stats)===JSON.stringify(s0.stats)
    console.log((s.label.replace(/^Operation · /,'')===h1&&(overlay==='Structure'||ans===s.desc)&&close(await cam(),c0)&&same?'PASS ':'FAIL ')+'Hold · '+pick+' · click '+key(s)+' → "'+h1+'"'+(ans?' · '+ans:'')+' · surface '+s1.surface+' · camera same '+close(await cam(),c0)+' · drawing same '+same)
  }
  const now=await snap()
  const k=now.sites.find(x=>x.micro&&x.ok&&x.tab===0)
  const found=await page.evaluate(k=>[...document.querySelectorAll('.sky button.site.micro')].filter(n=>n.dataset.frame===k.frame&&n.dataset.pick===k.pick).map(n=>{n.focus();return document.activeElement===n}),k)
  await page.keyboard.press('Space');await idle()
  const h1=await page.locator('aside h1').innerText()
  const c1=await cam()
  await page.keyboard.press('Enter');await idle()
  const after=await snap()
  console.log((found[0]&&h1===k.label.replace(/^Operation · /,'')&&close(c1,c0)?'PASS ':'FAIL ')+'Hold · '+pick+' · keyboard focus '+JSON.stringify(found)+' then Space on '+key(k)+' → "'+h1+'" · then Enter → surface '+after.surface+' · detail '+await detail.inputValue()+' · open '+after.stats.expanded+' (was '+s0.stats.expanded+')')
}
await browser.close()
