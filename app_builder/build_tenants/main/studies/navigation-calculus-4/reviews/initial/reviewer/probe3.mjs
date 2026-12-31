// Reviewer probe 3: separate each condition of the minimap drag composition (C8) with explicit tolerances.
import {chromium} from 'playwright'
const url=new URL('../dist/multiverse-lab/navigation-calculus-4/index.html',import.meta.url).href
const browser=await chromium.launch()
const ctx=await browser.newContext({offline:true,viewport:{width:1440,height:900}})
const page=await ctx.newPage()
page.setDefaultTimeout(4000)
const sky=page.locator('.sky'),weave=sky.locator('.weave'),plot=page.locator('.miniPlot')
const detail=page.getByRole('combobox',{name:'Detail',exact:true})
const idle=async()=>{await page.locator('.sky[data-moving="no"]').waitFor();await page.waitForTimeout(40)}
const cam=async()=>(await sky.getAttribute('data-camera')).split(',').map(Number)
const enter=async id=>{await sky.locator('button[data-pick="'+id+'"]').first().press('Enter');await idle()}
const back=async()=>{await page.locator('nav').getByRole('button',{name:'Back',exact:true}).click();await idle()}
const rel=(a,b)=>Math.abs(a-b)/Math.max(1e-12,Math.abs(a))
for(const m of ['Automatic','Minimal','Hold','Maximum','Custom']){
  await page.goto(url);await page.evaluate(()=>localStorage.clear());await page.reload();await idle()
  await enter('harbour');await enter('terminal')
  await detail.selectOption(m);await idle()
  const c0=await cam(),depth0=await page.locator('nav .trail button').count()
  const w=await plot.locator('.windowBox').boundingBox(),r=await plot.boundingBox()
  const x=w.x+w.width/2,y=w.y+w.height/2
  await page.mouse.move(x,y);await page.mouse.down()
  const scales=[]
  for(let i=1;i<=10;i++){
    await page.mouse.move(x+i/10*156.96*255/1015*r.width/192,y)
    scales.push(rel(c0[2],(await cam())[2]))
  }
  const during=await plot.getAttribute('data-scope')
  await page.mouse.up();await idle()
  const c1=await cam(),s1=await sky.getAttribute('data-surface'),after=await plot.getAttribute('data-scope')
  const expected=255*r.width/192/r.width*192 // one sibling pitch in local units of the enclosing frame
  await back()
  const c2=await cam(),s2=await sky.getAttribute('data-surface')
  await back()
  const s3=await sky.getAttribute('data-surface')
  console.log(JSON.stringify({mode:m,scaleDriftMax:Math.max(...scales).toExponential(1),dx:(c1[0]-c0[0]).toFixed(4),dy:(c1[1]-c0[1]).toExponential(1),
    scopeDuring:during,scopeAfter:after,arrived:s1,backTo:s2,backError:[rel(c0[0],c2[0]),rel(c0[1],c2[1]),rel(c0[2],c2[2])].map(v=>v.toExponential(1)).join(),
    secondBack:s3,detail:await detail.inputValue()}))
}
await browser.close()
