// Reviewer probe 4: does the Scroll input choice survive List/Map and reload? Selection on manual return?
import {chromium} from 'playwright'
import {pathToFileURL,fileURLToPath} from 'node:url'
const url=pathToFileURL(fileURLToPath(new URL('../dist/multiverse-lab/navigation-calculus-3/index.html',import.meta.url))).href
const b=await chromium.launch()
try{
  const ctx=await b.newContext({offline:true,viewport:{width:1440,height:900}})
  const page=await ctx.newPage()
  page.setDefaultTimeout(4000)
  const raf=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const settle=async()=>{await raf();await page.waitForFunction(()=>document.querySelector('.sky')?.dataset.moving==='no');await raf()}
  const cam=async()=>(await page.locator('.sky').getAttribute('data-camera')).split(',').map(Number)
  await page.goto(url);await settle()
  const input=page.getByLabel('Scroll input')
  await input.selectOption('mouse')
  const r=await page.locator('.sky').boundingBox()
  await page.mouse.move(r.x+r.width/2+150,r.y+r.height/2)
  const a=await cam();await page.mouse.wheel(0,-4.000244140625);await settle();const m=await cam()
  await page.getByRole('button',{name:'List',exact:true}).click()
  await page.getByRole('button',{name:'Map',exact:true}).click();await settle()
  const afterList=await input.inputValue()
  await input.selectOption('mouse');await page.getByRole('button',{name:'Save place',exact:true}).click()
  await page.reload();await settle()
  console.log(JSON.stringify({mouseModeNotchZoomRatio:m[2]/a[2],afterListMap:afterList,afterReload:await input.inputValue()}))
  // selection on manual return: select a place in harbour, drag-pan away to a neighbouring world and back
  await page.goto(url);await settle()
  await page.locator('.sky button[data-pick="harbour"]').press('Enter');await settle()
  await page.locator('.sky button[data-pick="terminal"]').click();await settle()
  const sel0=await page.evaluate(()=>document.querySelector('.sky button.selected')?.dataset.pick??null)
  const h1=await page.locator('h1').innerText()
  const c0=await cam()
  const cx=r.x+r.width/2,cy=r.y+r.height/2
  const seen=new Set()
  for(const dir of [1,-1])for(let i=0;i<6;i++){
    await page.mouse.move(cx-dir*240,cy+dir*60);await page.mouse.down();await page.mouse.move(cx+dir*240,cy-dir*60,{steps:8});await page.mouse.up();await raf()
    seen.add(await page.locator('.sky').getAttribute('data-surface'))
  }
  await settle()
  const c1=await cam()
  console.log(JSON.stringify({selectedBefore:sel0,headingBefore:h1,surfacesSeen:[...seen],surfaceAfter:await page.locator('.sky').getAttribute('data-surface'),
    selectedAfter:await page.evaluate(()=>document.querySelector('.sky button.selected')?.dataset.pick??null),headingAfter:await page.locator('h1').innerText(),
    camOffPx:[(c1[0]-c0[0])*c0[2],(c1[1]-c0[1])*c0[2]].map(x=>Math.round(x*100)/100)}))
  await ctx.close()
}finally{await b.close()}
