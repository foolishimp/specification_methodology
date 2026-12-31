// Reviewer recheck probe 6: F2 sub-cases with the pointer on the canvas, and blocked storage.
import {chromium} from 'playwright'
import {pathToFileURL,fileURLToPath} from 'node:url'
const url=pathToFileURL(fileURLToPath(new URL('../dist/multiverse-lab/navigation-calculus-3/index.html',import.meta.url))).href
const r3=x=>Math.round(x*1000)/1000
const b=await chromium.launch()
try{
  for(const blocked of [false,true]){
    const ctx=await b.newContext({offline:true,viewport:{width:1440,height:900}})
    if(blocked)await ctx.addInitScript(()=>{
      const deny=()=>{throw new DOMException('denied','SecurityError')}
      Storage.prototype.getItem=deny;Storage.prototype.setItem=deny
    })
    const page=await ctx.newPage()
    page.setDefaultTimeout(4000)
    const errors=[];page.on('pageerror',e=>errors.push(e.message))
    const sky=page.locator('.sky')
    const raf=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    const settle=async()=>{await raf();await page.waitForFunction(()=>document.querySelector('.sky')?.dataset.moving==='no');await raf()}
    const cam=async()=>(await sky.getAttribute('data-camera')).split(',').map(Number)
    const input=page.getByLabel('Scroll input')
    await page.goto(url);await settle()
    const R=await sky.boundingBox(),P={x:Math.round(R.x+R.width/2)+140,y:Math.round(R.y+R.height/2)-60}
    const res={blocked,initial:await input.inputValue()}
    await input.selectOption('mouse')
    await page.getByRole('button',{name:'List',exact:true}).click()
    await page.getByRole('button',{name:'Map',exact:true}).click();await settle()
    res.afterListMap=await input.inputValue()
    await page.mouse.move(P.x,P.y)
    let a=await cam();await page.mouse.wheel(0,-4.000244140625);await settle();let c=await cam();res.mouseFine=r3(c[2]/a[2])
    a=c;await page.keyboard.down('Control');await page.mouse.wheel(0,-10);await page.keyboard.up('Control');await settle();c=await cam();res.mousePinch=r3(c[2]/a[2])
    a=c;await page.waitForTimeout(800);await page.mouse.wheel(30,0);await settle();c=await cam();res.mouseHorizontalPanPx=r3((c[0]-a[0])*a[2])
    a=c;await page.keyboard.down('Shift');await page.mouse.wheel(0,25);await page.keyboard.up('Shift');await settle();c=await cam();res.mouseShiftPanPx=[r3((c[0]-a[0])*a[2]),r3(c[2]/a[2])]
    await input.selectOption('trackpad');await page.mouse.move(P.x,P.y)
    a=await cam();await page.mouse.wheel(0,120);await settle();c=await cam();res.trackpad120={panPx:r3((c[1]-a[1])*a[2]),k:r3(c[2]/a[2])}
    a=c;await page.keyboard.down('Control');await page.mouse.wheel(0,-10);await page.keyboard.up('Control');await settle();c=await cam();res.trackpadPinch=r3(c[2]/a[2])
    res.hint=await page.locator('.hint').innerText()
    await page.reload();await settle();res.afterReload=await input.inputValue()
    res.errors=errors
    console.log(JSON.stringify(res))
    await ctx.close()
  }
}finally{await b.close()}
