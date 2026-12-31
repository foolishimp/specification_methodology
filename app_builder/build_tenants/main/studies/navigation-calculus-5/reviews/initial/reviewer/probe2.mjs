// Reviewer probe 2: selected place under expanded detail while zooming out and switching drawings.
import { chromium } from 'playwright'
import { pathToFileURL, fileURLToPath } from 'node:url'
import path from 'node:path'

const here=path.dirname(fileURLToPath(import.meta.url))
const url=pathToFileURL(path.join(here,'../dist/multiverse-lab/navigation-calculus-5/index.html')).href
const drawings=['Terrain','Process','Operations']
const browser=await chromium.launch()
try{
  for(const [width,height] of [[1440,900],[390,844]]){
    const ctx=await browser.newContext({offline:true,viewport:{width,height},reducedMotion:'no-preference'})
    const p=await ctx.newPage()
    p.setDefaultTimeout(5000)
    const issues=[]
    p.on('pageerror',e=>issues.push(e.message))
    const sky=p.locator('.sky')
    const settled=async()=>{await p.waitForFunction(()=>!document.querySelector('.sky[data-moving="yes"]'));await p.waitForTimeout(60);await p.waitForFunction(()=>!document.querySelector('.sky[data-moving="yes"]'))}
    const group=p.getByRole('group',{name:'Canvas renderer'})
    const draw=async name=>{await group.getByRole('button',{name,exact:true}).click();await settled()}
    const field=async(name,value)=>{await p.getByRole('combobox',{name,exact:true}).selectOption(value);await settled()}
    const ids=()=>sky.locator('button[data-pick]').evaluateAll(bs=>bs.map(b=>b.dataset.frame+'/'+b.dataset.pick))
    const snap=()=>p.evaluate(()=>{
      const sky=document.querySelector('.sky')
      const sites=[...sky.querySelectorAll('button[data-pick]')]
      return {camera:sky.dataset.camera,surface:sky.dataset.surface,h1:document.querySelector('h1')?.innerText,
        buttons:sites.length,micro:sites.filter(b=>b.classList.contains('micro')).length,
        tabbable:sites.filter(b=>b.tabIndex===0).length,
        selected:sites.filter(b=>b.classList.contains('selected')).map(b=>b.dataset.frame+'/'+b.dataset.pick).join(),
        pin:sky.querySelectorAll('.weave circle').length,labels:sky.querySelectorAll('button.districtLabel').length,
        bindings:sky.querySelectorAll('.binding').length}
    })
    for(const detail of ['Maximum','Hold']){
      await p.goto(url)
      await p.evaluate(()=>{localStorage.clear()})
      await p.reload()
      await p.evaluate(()=>document.fonts.ready)
      await settled()
      await field('Camera motion','Instant')
      await draw('Terrain')
      await sky.locator('button[data-pick="harbour"]').press('Enter')
      await settled()
      if(detail==='Hold'){await field('Detail','Maximum');await field('Detail','Hold')}else await field('Detail',detail)
      const available=await ids()
      const own=available.find(i=>i.startsWith('harbour/'))??available[0]
      console.log(width,detail,'available',available.join(' '),'· choosing',own)
      const [frame,pick]=own.split('/')
      await sky.locator('button[data-frame="'+frame+'"][data-pick="'+pick+'"]').click()
      await settled()
      for(let z=0;z<5;z++){
        const row={},sets={}
        for(const name of drawings){
          await draw(name)
          const s=await snap()
          sets[name]=await ids()
          row[name]=[s.buttons+' btn',s.micro+' micro',s.tabbable+' tab','sel='+(s.selected||'-'),'pin='+s.pin,'labels='+s.labels,'arrows='+s.bindings].join(' ')
          row.where=s.surface+' @ '+s.camera+' · '+s.h1
        }
        await draw('Terrain')
        const again=await snap()
        console.log(width,detail,'zoomout×'+z,JSON.stringify(row,null,1),'terrain-again sel='+(again.selected||'-'))
        const lost=sets.Terrain.filter(i=>!sets.Process.includes(i))
        if(lost.length)console.log('   selectable in Terrain, absent in Process:',lost.length,lost.slice(0,8).join(' '))
        const lostOps=sets.Terrain.filter(i=>!sets.Operations.includes(i))
        if(lostOps.length)console.log('   selectable in Terrain, absent in Operations:',lostOps.length,lostOps.slice(0,8).join(' '))
        const gained=[...sets.Process,...sets.Operations].filter(i=>!sets.Terrain.includes(i))
        if(gained.length)console.log('   absent in Terrain, selectable elsewhere:',[...new Set(gained)].length)
        await p.getByRole('button',{name:'Zoom out',exact:true}).click()
        await settled()
      }
    }
    console.log(width,'issues',JSON.stringify(issues))
    await ctx.close()
  }
}catch(e){console.log('PROBE ERROR',e.stack)}finally{await browser.close()}
