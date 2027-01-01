import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import test from 'node:test'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const button=(p,name)=>p.getByRole('button',{name,exact:true})
const focus=p=>p.evaluate(()=>document.activeElement.dataset.place)
const saved=p=>p.evaluate(()=>JSON.stringify(Object.entries(localStorage)))
async function load(p,path){
  const choose=p.waitForEvent('filechooser')
  await button(p,'Import JSON').press('Enter')
  await (await choose).setFiles(resolve('../../'+path))
}
test('F08 at matched positions, button, shortcut, stale geometry and a prior saved visit',async t=>{
  const browser=await chromium.launch()
  t.after(()=>browser.close())
  for(const width of [1344,390]){
    let matched
    for(const candidate of ['shortcut','return']){
      for(const shortcut of [false,true]){
        const p=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce',offline:true})
        p.setDefaultTimeout(4500)
        p.on('pageerror',e=>console.error(e.message))
        await p.goto(pathToFileURL(resolve('dist/'+candidate+'.html')).href+'#projects')
        await load(p,'specification/proposals/formal-induction/project/models.json')
        await p.getByText('Model revisions imported.',{exact:true}).waitFor()
        await load(p,'.ai-workspace/work/T-051/results/before.json')
        await button(p,'Open Why did I lose my place? · mv-phase-zero').press('Enter')
        const before=await saved(p)
        const link=p.getByRole('region',{name:'Inspector'}).getByRole('button').filter({hasText:'Checks a refusal'}).first()
        await link.evaluate(e=>e.scrollIntoView({block:'center'}))
        const origin=await link.getAttribute('data-place')
        const start=await link.boundingBox()
        const inspector=()=>p.locator('.pv-inspector').evaluate(el=>el.scrollTop)
        const top=await inspector()
        const initial=await p.evaluate(()=>scrollY)
        const follow=async()=>{
          await link.press('Enter')
          await p.getByRole('button',{name:'Show trail'}).getByText(/9/).waitFor()
        }
        await follow()
        if(shortcut){
          await p.locator('.pv-work [data-place=location]').first().focus()
          await p.keyboard.press('Alt+Shift+ArrowLeft')
        }else await button(p,'Back').press('Enter')
        await link.waitFor()
        await p.waitForFunction(place=>document.activeElement.dataset.place===place,origin)
        const end=await link.boundingBox()
        const geometry=[start.x,start.y,initial,end.x,end.y,await p.evaluate(()=>scrollY)]
        const result={width,candidate,shortcut,geometry,inspector:[top,await inspector()]}
        console.log(JSON.stringify(result))
        if(!matched)matched=geometry
        assert.deepEqual(geometry,matched)
        assert.deepEqual(geometry.slice(0,3),geometry.slice(3))
        if(candidate==='return'){
          const report=button(p,'What came back?')
          await report.waitFor()
          assert.equal(await focus(p),origin)
          const dy=Math.round(end.y-start.y),dx=Math.round(end.x-start.x)
          await report.press('Enter')
          const reading=p.getByRole('status').filter({hasText:'Link focused'})
          await reading.getByText('Movement · '+dx+' px across · '+dy+' px down',{exact:true}).waitFor()
          await report.press('Enter')
          if(width===1344&&!shortcut){
            await link.evaluate(e=>e.scrollIntoView({block:'center'}))
            const startY=(await link.boundingBox()).y
            await follow()
            // Shift this Inspector once on focus. A successful comparison must
            // report the displacement, even though the same link has focus.
            await p.evaluate(origin=>{
              const shift=e=>{
                if(e.target.dataset.place!==origin)return
                document.removeEventListener('focusin',shift)
                e.target.closest('.pv-inspector').scrollTop-=5
              }
              document.addEventListener('focusin',shift)
            },origin)
            await button(p,'Back').press('Enter')
            await report.waitFor()
            assert.equal((await link.boundingBox()).y-startY,5)
            await report.press('Enter')
            await reading.getByText('Movement · 0 px across · 5 px down',{exact:true}).waitFor()
            await report.press('Enter')
          }
          await follow()
          await p.setViewportSize({width:width+16,height:844})
          await button(p,'Back').press('Enter')
          await report.press('Enter')
          await p.getByText('Earlier position unknown',{exact:true}).waitFor()
          await button(p,'Back').press('Enter')
          await report.press('Enter')
          await p.getByText('Earlier position unknown',{exact:true}).waitFor()
        }else assert.equal(await button(p,'What came back?').count(),0)
        assert.equal(await saved(p),before)
        await p.close()
      }
    }
  }
})

test('the local compiler refuses a changed review pin and undeclared programs',async()=>{
  const {verified,successor}=await import('../code/observation/successor.mjs')
  await assert.rejects(verified('05-next','0'.repeat(64)),/Changed proposal/)
  await assert.rejects(successor('arbitrary'),/Unknown comparison/)
})
