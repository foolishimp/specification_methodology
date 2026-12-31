// Reviewer probe 4 (recheck): expanded-map legibility in Maximum, Hold and Custom on the frozen page.
import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'
const dist=new URL('../dist/multiverse-lab/navigation-calculus-4/',import.meta.url)
const d=JSON.parse(await readFile(new URL('dataset.json',dist)))
const under=id=>{const s=new Set([id]);const go=i=>{for(const p of d.nodes[i].children)if(!s.has(p.ref)){s.add(p.ref);go(p.ref)}};go(id);return s}
const browser=await chromium.launch()
const ctx=await browser.newContext({offline:true,viewport:{width:1440,height:900}})
const page=await ctx.newPage()
page.setDefaultTimeout(4000)
const issues=[]
page.on('pageerror',e=>issues.push(e.message))
page.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))issues.push(r.url())})
const sky=page.locator('.sky')
const button=name=>page.getByRole('button',{name,exact:true})
const detail=page.getByRole('combobox',{name:'Detail',exact:true})
const idle=async()=>{await page.locator('.sky[data-moving="no"]').waitFor();await page.waitForTimeout(50)}
const cam=async()=>(await sky.getAttribute('data-camera')).split(',').map(Number)
const close=(a,b)=>a.every((x,i)=>Math.abs(x-b[i])<=1e-9*Math.max(1,Math.abs(x)))
const measure=()=>page.evaluate(()=>{
  const sky=document.querySelector('.sky'),R=sky.getBoundingClientRect(),cx=R.x+R.width/2,cy=R.y+R.height/2
  const box=n=>{const b=n.getBoundingClientRect();return {l:b.left,t:b.top,r:b.right,b:b.bottom,w:b.width,h:b.height,x:b.x+b.width/2,y:b.y+b.height/2}}
  const hit=(a,b)=>a.l<b.r-.5&&b.l<a.r-.5&&a.t<b.b-.5&&b.t<a.b-.5
  const weave=sky.querySelector('.weave')
  const dots=[]
  if(weave)for(const p of [...weave.querySelectorAll('path')].slice(2))
    for(const m of p.getAttribute('d').matchAll(/M(-?[\d.]+) (-?[\d.]+)h(-?[\d.]+)/g))dots.push([cx+Number(m[1])+Number(m[3])/2,cy+Number(m[2])])
  const words=el=>{
    let broken=0
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
    for(let t;t=walker.nextNode();)for(const m of t.data.matchAll(/\S+/g)){
      const r=document.createRange();r.setStart(t,m.index);r.setEnd(t,m.index+m[0].length)
      const tops=new Set([...r.getClientRects()].filter(q=>q.width>0).map(q=>Math.round(q.top)))
      if(tops.size>1)broken++
    }
    return broken
  }
  const sites=[...sky.querySelectorAll('button.site')].map(n=>{
    const b=box(n),inside=b.x>R.left&&b.x<R.right&&b.y>R.top&&b.y<R.bottom
    const top=inside?document.elementFromPoint(b.x,b.y):null
    const plate=n.querySelector('.plate'),badge=n.querySelector('.badge.tagged')
    const bb=badge&&box(badge),btop=bb&&bb.x>R.left&&bb.x<R.right&&bb.y>R.top&&bb.y<R.bottom?document.elementFromPoint(bb.x,bb.y):null
    return {micro:n.classList.contains('micro'),expanded:n.classList.contains('expanded'),label:n.getAttribute('aria-label')||'',
      desc:n.getAttribute('aria-description')||'',title:n.title,frame:n.dataset.frame,pick:n.dataset.pick,b,inside,tab:n.tabIndex,
      ownHit:!top||n.contains(top),coveredInMap:!!top&&!n.contains(top)&&sky.contains(top),coveredBy:top&&!n.contains(top)?top.className?.baseVal??top.className:'',
      dot:inside?Math.min(...dots.map(q=>Math.hypot(q[0]-b.x,q[1]-b.y)),1e9):0,
      broken:plate?words(plate):0,clipped:plate?[...plate.querySelectorAll('span')].some(s=>s.scrollWidth>s.clientWidth+1):false,
      badgeCovered:!!btop&&!n.contains(btop),hasBadge:!!badge}
  })
  const labels=[...sky.querySelectorAll('.districtLabel')].map(n=>({b:box(n),text:n.innerText,full:n.title||n.getAttribute('aria-label'),broken:words(n)}))
  let labelOverSite=0,microOverMicro=0,labelOverLabel=0
  for(const l of labels)for(const s of sites)if(hit(l.b,s.b))labelOverSite++
  for(let i=0;i<labels.length;i++)for(let j=i+1;j<labels.length;j++)if(hit(labels[i].b,labels[j].b))labelOverLabel++
  const micro=sites.filter(s=>s.micro)
  for(let i=0;i<micro.length;i++)for(let j=i+1;j<micro.length;j++)if(hit(micro[i].b,micro[j].b))microOverMicro++
  return {sites,labels,labelOverSite,labelOverLabel,microOverMicro,stats:weave?{...weave.dataset}:null,overlay:document.querySelector('select[aria-label=Overlay]').value}
})
const out=(ok,name,extra='')=>console.log((ok===null?'NOTE ':ok?'PASS ':'FAIL ')+name+(extra?' · '+extra:''))

const targets=[['chain','Capital to crops','Structure'],['trade','Trading desk','Evidence'],['harbour','Harbour Works','Evidence']]
for(const [pick,name,overlay] of targets)for(const mode of ['Maximum','Hold','Custom']){
  const tag=mode+' · '+name+' · '+overlay
  try{
    await page.goto(url());await page.evaluate(()=>localStorage.clear());await page.reload();await idle()
    await page.getByRole('combobox',{name:'Overlay',exact:true}).selectOption(overlay);await idle()
    const t=await sky.locator('button[data-pick="'+pick+'"]').first().boundingBox()
    const P={x:t.x+t.width/2,y:t.y+t.height/2}
    if(mode==='Maximum')await detail.selectOption('Maximum')
    if(mode==='Custom'){await button('Areas').click();await button('Focus '+name).click()}
    if(mode==='Hold'){
      await sky.locator('button[data-pick="'+pick+'"]').first().press('Enter');await idle()
      await detail.selectOption('Hold');await button('Return to overview').click()
    }
    await idle()
    const allowed=under(pick);allowed.add(d.root)
    const bad={name:[],desc:[],small:[],dot:[],covered:[],broken:[],badge:[],labelOverSite:0,labelOverLabel:0,microOverMicro:0,foreign:[],labelBroken:[]}
    const ladder=[];let best=null
    await page.mouse.move(P.x,P.y)
    for(let step=0;step<=11;step++){
      if(step){await page.mouse.wheel(0,-100);await page.waitForTimeout(140);await idle()}
      const m=await measure(),k=(await cam())[2]
      const micro=m.sites.filter(s=>s.micro),full=m.sites.filter(s=>!s.micro)
      ladder.push(micro.length+'/'+full.filter(s=>s.expanded).length+'/'+m.labels.length+'/'+m.stats.marks)
      for(const s of m.sites){
        const id=step+':'+s.frame+'/'+s.pick
        if(!s.label)bad.name.push(id)
        if(m.overlay!=='Structure'&&(!s.desc||!s.title.endsWith(s.desc)))bad.desc.push(id)
        if(s.micro&&Math.min(s.b.w,s.b.h)<23.5)bad.small.push(id+' '+s.b.w.toFixed(0)+'x'+s.b.h.toFixed(0))
        if(s.inside&&s.dot>1.5)bad.dot.push(id+' '+s.dot.toFixed(1))
        if(s.coveredInMap)bad.covered.push(id+' by '+s.coveredBy)
        if(s.broken)bad.broken.push(id+' '+s.label)
        if(s.badgeCovered)bad.badge.push(id)
        if(mode==='Custom'&&!allowed.has(s.frame))bad.foreign.push(id)
      }
      for(const l of m.labels)if(l.broken)bad.labelBroken.push(step+':'+l.full)
      bad.labelOverSite+=m.labelOverSite;bad.labelOverLabel+=m.labelOverLabel;bad.microOverMicro+=m.microOverMicro
      if(micro.length&&(!best||micro.length>=best.n))best={n:micro.length,step,k}
    }
    const fails=Object.entries(bad).filter(([,v])=>Array.isArray(v)?v.length:v)
    out(!fails.length,tag,'micro/expanded/labels/marks by wheel step '+ladder.join(' ')+(fails.length?' · '+fails.map(([k,v])=>k+': '+(Array.isArray(v)?v.length+' e.g. '+v.slice(0,3).join('; '):v)).join(' | '):''))
    // Select compact symbols at the last step that still has them: identity, reading, camera
    const m=await measure()
    let micro=m.sites.filter(s=>s.micro&&s.ownHit&&s.inside)
    if(!micro.length){out(null,tag+' · selection','no compact symbol at the final step')}
    else{
      const res=[];let ok=true
      for(const s of [micro[0],micro[Math.floor(micro.length/2)],micro.at(-1)]){
        const before=await cam()
        await page.mouse.click(s.b.x,s.b.y);await idle()
        const h1=await page.locator('aside h1').innerText()
        const ans=m.overlay==='Structure'?'':await page.locator('aside .answer .result').evaluate(n=>[...n.children].map(c=>c.textContent).join(' · '))
        const pressed=await sky.locator('button.site[aria-pressed="true"]').evaluateAll(n=>n.map(x=>x.dataset.frame+'/'+x.dataset.pick))
        const same=close(await cam(),before)
        const good=s.label.replace(/^Operation · /,'')===h1&&(m.overlay==='Structure'||ans===s.desc)&&same&&pressed.length===1&&pressed[0]===s.frame+'/'+s.pick
        if(!good){ok=false;res.push(JSON.stringify({s:s.label,desc:s.desc,h1,ans,same,pressed}))}
      }
      out(ok,tag+' · click on compact symbols selects that exact placement, inspector name and reading match, camera unchanged',res.join(' '))
      const first=(await measure()).sites.find(s=>s.micro&&s.tab===0)
      if(first){
        const loc=sky.locator('button.site[data-frame="'+first.frame+'"][data-pick="'+first.pick+'"]').first()
        const before=await cam()
        await loc.focus();await page.keyboard.press('Space');await idle()
        const h1=await page.locator('aside h1').innerText()
        out(h1===first.label.replace(/^Operation · /,'')&&close(await cam(),before),tag+' · keyboard Space on a compact symbol selects it',h1)
      }
    }
  }catch(e){out(false,tag,'probe error: '+e.message.split('\n')[0])}
}
// Automatic stays free of the new classes; distant Maximum still draws everything; switching keeps the camera mid-ladder
try{
  await page.goto(url());await page.evaluate(()=>localStorage.clear());await page.reload();await idle()
  await sky.locator('button[data-pick="trade"]').first().hover()
  for(let i=0;i<3;i++){await page.mouse.wheel(0,-100);await page.waitForTimeout(140)}
  await idle()
  const c0=await cam(),a=await measure(),moved=[]
  for(const mo of ['Maximum','Hold','Custom','Minimal','Automatic']){await detail.selectOption(mo);await idle();if(!close(await cam(),c0))moved.push(mo)}
  await detail.selectOption('Minimal');await idle();const mi=await measure()
  out(!moved.length&&!a.sites.some(s=>s.micro||s.expanded)&&!mi.sites.some(s=>s.micro||s.expanded),'Automatic and Minimal carry no compact or reserved-heading styling; mode switches at an intermediate scale keep the camera',moved.join())
  await button('Return to overview').click();await idle();await detail.selectOption('Maximum')
  for(let i=0;i<4;i++){await button('Zoom out').click();await idle()}
  const f=await measure()
  out(f.stats.marks==='761'&&f.stats.expanded==='151'&&f.stats.links==='482'&&f.stats.cross==='657','Maximum at the floor still draws 761 marks, 482 local and 657 cross links',JSON.stringify(f.stats)+' labels '+f.labels.map(l=>l.text).join(','))
}catch(e){out(false,'baseline','probe error: '+e.message.split('\n')[0])}
out(!issues.length,'no page errors or non-local requests',issues.slice(0,3).join())
await browser.close()
function url(){return new URL('index.html',dist).href}
