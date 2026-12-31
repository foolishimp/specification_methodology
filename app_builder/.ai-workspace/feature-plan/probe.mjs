// Usage from a scratch app_builder after building both pages
// node .ai-workspace/feature-plan/probe.mjs path/to/nav5/index.html path/to/history/index.html
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const {chromium}=createRequire(resolve('build_tenants/main/package.json'))('playwright')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const out={browser:browser.version(),width:1600,height:1000,pages:[]}
try{
 for (const [i,file] of process.argv.slice(2).entries()){
  const ctx=await browser.newContext({offline:true,viewport:{width:out.width,height:out.height},reducedMotion:'no-preference'})
  const p=await ctx.newPage()
  p.setDefaultTimeout(4500)
  await p.goto(pathToFileURL(resolve(file)).href)
  await p.locator('button').first().waitFor()
  const snapshot=async()=>p.evaluate(()=>({
    motion:[...document.querySelectorAll('[data-motion]')].map(x=>x.dataset.motion),
    controls:[...new Set([...document.querySelectorAll('button,select,input')].filter(x=>x.getClientRects().length).map(x=>x.ariaLabel||x.title||x.innerText||x.placeholder).filter(Boolean))]}))
  const row={surface:i?'T-040':'Navigation 5',sha256:createHash('sha256').update(readFileSync(file)).digest('hex'),initial:await snapshot()}
  await p.getByRole('button',{name:i?/^View settings/:/^Personal HUD/}).first().click()
  row.settings=await snapshot()
  out.pages.push(row)
  await ctx.close()
 }
 if(out.pages.length!==2)throw Error('Supply both paths')
 console.log(JSON.stringify(out,null,2))
}finally{await browser.close()}
