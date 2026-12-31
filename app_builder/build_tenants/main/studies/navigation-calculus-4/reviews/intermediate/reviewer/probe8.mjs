// Reviewer probe 8 (recheck): after selecting a compact symbol in another world at overview scale, what sits over the lower right of the map?
import {chromium} from 'playwright'
const url=new URL('../dist/multiverse-lab/navigation-calculus-4/index.html',import.meta.url).href
const browser=await chromium.launch()
const page=await (await browser.newContext({offline:true,viewport:{width:1440,height:900}})).newPage()
page.setDefaultTimeout(4000)
const sky=page.locator('.sky')
const idle=async()=>{await page.locator('.sky[data-moving="no"]').waitFor();await page.waitForTimeout(60)}
const state=()=>page.evaluate(()=>{
  const sky=document.querySelector('.sky')
  const plot=document.querySelector('.locator')?.getBoundingClientRect()
  const covered=[...sky.querySelectorAll('button.site')].filter(n=>{const b=n.getBoundingClientRect(),top=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)
    return top&&!n.contains(top)&&!sky.contains(top)}).map(n=>n.getAttribute('aria-label'))
  return {surface:sky.dataset.surface,minimap:document.querySelector('.miniToggle').getAttribute('aria-expanded'),
    panel:plot?[plot.left,plot.top,plot.right,plot.bottom].map(Math.round):null,sitesUnderChrome:covered,camera:sky.dataset.camera}
})
for(const mode of ['Hold','Maximum']){
  await page.goto(url);await page.evaluate(()=>localStorage.clear());await page.reload();await idle()
  const t=await sky.locator('button[data-pick="chain"]').first().boundingBox()
  if(mode==='Hold'){await sky.locator('button[data-pick="chain"]').first().press('Enter');await idle()}
  await page.getByRole('combobox',{name:'Detail',exact:true}).selectOption(mode)
  await page.getByRole('button',{name:'Return to overview',exact:true}).click();await idle()
  await page.mouse.move(t.x+t.width/2,t.y+t.height/2)
  await page.mouse.wheel(0,-100);await page.waitForTimeout(140);await idle()
  console.log(mode+' before selection',JSON.stringify(await state()))
  const b=await sky.locator('button.site.micro[data-frame="compute"]').first().boundingBox()
  await page.mouse.click(b.x+b.width/2,b.y+b.height/2);await idle()
  console.log(mode+' after selecting a compact symbol in Cloud & compute',JSON.stringify(await state()))
  await page.getByRole('button',{name:'Minimap',exact:true}).click();await idle()
  console.log(mode+' after collapsing the minimap',JSON.stringify(await state()))
}
await browser.close()
