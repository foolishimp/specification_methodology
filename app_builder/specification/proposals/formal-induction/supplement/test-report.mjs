import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('build_tenants/main/package.json'))('playwright')
const browser=await chromium.launch()
try{
for(const width of [1280,390,320]){
 const p=await browser.newPage({viewport:{width,height:960},deviceScaleFactor:.65,offline:true})
 p.setDefaultTimeout(2400)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(resolve(process.argv[2],'index.html')).href)
 const view=()=>p.locator('#result').innerText()
 assert.match(await view(),/R@3\s+start\s+Later\s+No move\s+P.in/)
 assert.equal(await p.locator('option').count(),67)
 await p.locator('#valuation').press('Enter')
 assert.match(await view(),/Later\s+R@3\s+start/)
 assert.equal(await p.locator('select').evaluate(el=>el.selectedOptions[0].text),'Record inspector · 17:32 · start')
 await p.locator('#receipt').press('Enter')
 const check=await p.evaluate(()=>{
 const count={bad:0,valid:0,stays:0}
 const sel=document.querySelector('select')
 for(let i=0;i<sel.options.length;i++){
 sel.selectedIndex=i
 sel.dispatchEvent(new Event('change'))
 const line=document.querySelector('#verdict').textContent
 count[line.startsWith('Earlier')?'bad':line.startsWith('Supported')?'valid':'stays']++
 }
 return {count,overflow:document.documentElement.scrollWidth-innerWidth}
 })
 console.log(width,check)
 assert.deepEqual(check,{count:{bad:32,valid:5,stays:30},overflow:0})
 await p.locator('#receipt').press('Enter')
 await p.evaluate(()=>window.scrollTo(0,0))
 await p.screenshot({path:process.argv[3]+'/report'+width+'.png'})
 assert.deepEqual(errors,[])
 await p.close()
}
}finally{await browser.close()}
