// Reviewer probe 3: probe2 corrected for integer pointer coordinates (the browser rounds them).
import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {atlas} from '../studies/navigation-calculus-3/geometry.mjs'
const dist=fileURLToPath(new URL('../dist/multiverse-lab/navigation-calculus-3/',import.meta.url))
const d=JSON.parse(await readFile(dist+'dataset.json','utf8'))
const world=atlas(d)
const url=pathToFileURL(dist+'index.html').href
const r2=x=>Math.round(x*100)/100
const b=await chromium.launch()
try{
  for(const [W,H] of [[1440,900],[390,844]]){
    const ctx=await b.newContext({offline:true,viewport:{width:W,height:H}})
    const page=await ctx.newPage()
    page.setDefaultTimeout(4000)
    const raf=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    const snap=()=>page.evaluate(()=>{
      const el=document.querySelector('.sky'),r=el.getBoundingClientRect()
      return {surface:el.dataset.surface,cam:el.dataset.camera.split(',').map(Number),l:r.left,t:r.top,w:r.width,h:r.height}
    })
    for(const picks of [['trade','g7'],['harbour','terminal'],['compute']]){
      await page.goto(url);await page.evaluate(()=>document.fonts.ready);await raf()
      const f=world.frames.get(JSON.stringify(picks))
      let s=await snap()
      // integer pointer, deliberately off the region centre
      const P={x:Math.round(s.l+s.w/2+(f.x-s.cam[0])*s.cam[2])+3,y:Math.round(s.t+s.h/2+(f.y-s.cam[1])*s.cam[2])-2}
      const A={x:s.cam[0]+(P.x-s.l-s.w/2)/s.cam[2],y:s.cam[1]+(P.y-s.t-s.h/2)/s.cam[2]}
      const start=s
      await page.mouse.move(P.x,P.y)
      const seq=[s.surface],steps=[];let max=0,maxDom=0,maxStep=0,prev=s
      for(let i=0;i<60;i++){
        const dy=-(6+(i%5)*2.3);steps.push(dy)
        await page.keyboard.down('Control');await page.mouse.wheel(0,dy);await page.keyboard.up('Control');await raf()
        s=await snap()
        max=Math.max(max,Math.hypot(s.l+s.w/2+(A.x-s.cam[0])*s.cam[2]-P.x,s.t+s.h/2+(A.y-s.cam[1])*s.cam[2]-P.y))
        maxStep=Math.max(maxStep,s.cam[2]/prev.cam[2]);prev=s
        if(s.surface!==seq.at(-1))seq.push(s.surface)
        // independent DOM check: region box centre vs atlas prediction relative to the pointer
        const dom=await page.evaluate(ref=>{const q=document.querySelector('.sky [data-region="'+ref+'"]');if(!q)return null;const r=q.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},world.frames.get(JSON.stringify(picks.slice(0,1))).id)
        const f1=world.frames.get(JSON.stringify(picks.slice(0,1)))
        if(dom)maxDom=Math.max(maxDom,Math.hypot(dom[0]-(P.x+(f1.x-A.x)*s.cam[2]),dom[1]-(P.y+(f1.y-A.y)*s.cam[2])))
      }
      const deep=s
      await page.waitForTimeout(800)
      for(const dy of steps.slice().reverse()){await page.keyboard.down('Control');await page.mouse.wheel(0,-dy);await page.keyboard.up('Control');await raf()}
      s=await snap()
      console.log(W+'x'+H,picks.join('/'),JSON.stringify({seq,maxAnchorOffPx:r2(max),maxRegionDomErrPx:r2(maxDom),maxStepRatio:r2(maxStep),deepMagnification:r2(deep.cam[2]/start.cam[2]),requested:r2(Math.exp(steps.reduce((a,x)=>a-x*.009,0))),
        afterReverse:{surface:s.surface,kRatio:r2(s.cam[2]/start.cam[2]),camOffPx:[r2((s.cam[0]-start.cam[0])*start.cam[2]),r2((s.cam[1]-start.cam[1])*start.cam[2])]}}))
    }
    await ctx.close()
  }
}finally{await b.close()}
