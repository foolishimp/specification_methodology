// Reviewer probe 2: locate the anchor displacement seen in probe.mjs section C.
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
  for(const [W,H] of [[1440,900],[1100,760],[390,844]]){
    const ctx=await b.newContext({offline:true,viewport:{width:W,height:H}})
    const page=await ctx.newPage()
    page.setDefaultTimeout(4000)
    const sky=page.locator('.sky')
    const raf=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    const snap=()=>page.evaluate(()=>{
      const el=document.querySelector('.sky'),r=el.getBoundingClientRect()
      const aside=document.querySelector('aside')?.getBoundingClientRect()
      return {surface:el.dataset.surface,cam:el.dataset.camera.split(',').map(Number),l:r.left,t:r.top,w:r.width,h:r.height,asideW:aside?.width,asideT:aside?.top,
        notice:document.querySelector('[role=status],.notice')?.innerText??''}
    })
    for(const picks of [['trade','g7'],['harbour','terminal']]){
      await page.goto(url);await page.evaluate(()=>document.fonts.ready);await raf()
      const f=world.frames.get(JSON.stringify(picks))
      let s=await snap()
      const P={x:s.l+s.w/2+(f.x-s.cam[0])*s.cam[2],y:s.t+s.h/2+(f.y-s.cam[1])*s.cam[2]}
      await page.mouse.move(P.x,P.y)
      const log=[];let prev=s,maxPage=0
      for(let i=0;i<60;i++){
        await page.keyboard.down('Control');await page.mouse.wheel(0,-(6+(i%5)*2.3));await page.keyboard.up('Control');await raf()
        s=await snap()
        // true page position of the atlas point that started under the pointer
        const px=s.l+s.w/2+(f.x-s.cam[0])*s.cam[2], py=s.t+s.h/2+(f.y-s.cam[1])*s.cam[2]
        const off=Math.hypot(px-P.x,py-P.y)
        maxPage=Math.max(maxPage,off)
        if(s.surface!==prev.surface||s.w!==prev.w||s.h!==prev.h||s.l!==prev.l||s.t!==prev.t)
          log.push({i,surface:prev.surface+'>'+s.surface,sky:[r2(prev.l),r2(prev.t),r2(prev.w),r2(prev.h)].join(' ')+' > '+[r2(s.l),r2(s.t),r2(s.w),r2(s.h)].join(' '),aside:r2(prev.asideW)+'>'+r2(s.asideW),anchorOffPx:[r2(px-P.x),r2(py-P.y)],kStep:r2(s.cam[2]/prev.cam[2])})
        prev=s
      }
      // DOM cross-check of the final position using the region element itself
      const dom=await page.evaluate(ref=>{const q=document.querySelector('.sky [data-region="'+ref+'"]');if(!q)return null;const r=q.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},f.id)
      console.log(W+'x'+H,picks.join('/'),JSON.stringify({maxAnchorOffPx:r2(maxPage),finalAnchorOff:[r2(s.l+s.w/2+(f.x-s.cam[0])*s.cam[2]-P.x),r2(s.t+s.h/2+(f.y-s.cam[1])*s.cam[2]-P.y)],domRegionOff:dom&&[r2(dom[0]-P.x),r2(dom[1]-P.y)],events:log},null,1))
    }
    await ctx.close()
  }
}finally{await b.close()}
