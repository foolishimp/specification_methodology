// Reviewer probe: skinQA5 F1 recheck. Read-only against the frozen offline page.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
const here=dirname(fileURLToPath(import.meta.url))
const url=pathToFileURL(resolve(here,'../dist/multiverse-lab/navigation-calculus-5/index.html')).href
const browser=await chromium.launch()
const out=[]
try{
  for(const modeSeq of [['Maximum'],['Maximum','Hold']])for(const zooms of [0,1,2])for(const drawing of ['Terrain','Process','Operations']){
    const ctx=await browser.newContext({offline:true,viewport:{width:1440,height:900}})
    const p=await ctx.newPage()
    p.setDefaultTimeout(4000)
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    const settled=()=>p.waitForFunction(()=>!document.querySelector('.sky[data-moving="yes"]'))
    const btn=name=>p.getByRole('button',{name,exact:true})
    const row={modes:modeSeq.join('>'),zooms,drawing}
    try{
      await p.goto(url)
      await p.evaluate(()=>document.fonts.ready)
      await btn(drawing).click();await settled()
      await p.locator('.sky').getByRole('button',{name:'Harbour Works',exact:true}).click();await settled()
      await btn('Enter Harbour Works').click();await settled()
      for(const m of modeSeq){await p.getByRole('combobox',{name:'Detail'}).selectOption(m);await settled()}
      const src=p.locator('.sky button.site').filter({hasText:'Energy source'})
      row.candidates=await src.count()
      const target=row.candidates?src.first():p.locator('.sky button.site[aria-label*="Energy source"]').first()
      await target.click();await settled()
      row.h1=await p.locator('h1').innerText()
      for(let i=0;i<zooms;i++){await btn('Zoom out').click();await settled()}
      await p.waitForTimeout(150)
      Object.assign(row,await p.evaluate(()=>{
        const sky=document.querySelector('.sky')
        const sites=[...sky.querySelectorAll('button.site')]
        const tab=sites.filter(e=>e.tabIndex===0&&!e.disabled&&e.getClientRects().length)
        return {camera:sky.dataset.camera.split(',').map(x=>(+x).toFixed(4)).join(','),sites:sites.length,tabbable:tab.length,
          picks:tab.map(e=>e.dataset.frame+'/'+e.dataset.pick).sort().join(' '),
          selected:sky.querySelector('button.selected')?.dataset.pick??null}
      }))
    }catch(e){row.error=e.message.split('\n')[0]}
    if(errors.length)row.pageErrors=errors
    out.push(row)
    await ctx.close()
  }
}finally{await browser.close()}
for(const r of out)console.log(JSON.stringify(r))
