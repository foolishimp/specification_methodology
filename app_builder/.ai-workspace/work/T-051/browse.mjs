import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const app=new URL('../../../',import.meta.url)
const {chromium}=createRequire(fileURLToPath(new URL('build_tenants/main/package.json',app)))('playwright')
const browser=await chromium.launch()
try{
 for(const width of [1320,390,320]){
  const p=await browser.newPage({offline:true,viewport:{width,height:950},deviceScaleFactor:.65})
  p.setDefaultTimeout(3000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(new URL('index.html',import.meta.url).href)
  const rows=p.locator('.row'),split=p.locator('#services button')
  assert.equal(await rows.count(),103)
  assert.equal(await p.locator('article').count(),22)
  assert.equal(await p.locator('section').count(),6)
  assert.equal(await split.count(),6)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
  if(process.argv[2])await p.screenshot({path:join(process.argv[2],width+'.png')})
  let sum=0
  for(let i=0;i<6;i++){
   await split.nth(i).press('Enter')
   assert.ok(await rows.count())
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
   sum+=await rows.count()
  }
  assert.equal(sum,103)
  await p.locator('#clear').press('Enter')
  const input=p.getByRole('searchbox')
  await input.fill('T-051 receipt')
  assert.ok(await rows.count())
  await p.locator('#layer').selectOption({index:5})
  assert.ok(await rows.count())
  await input.fill('field-does-not-exist')
  assert.equal(await rows.count(),0)
  await p.locator('#clear').press('Enter')
  assert.equal(await rows.count(),103)
  assert.deepEqual(errors,[])
  console.log(width,'px, 103 actions, six filters, layered search, empty result and reset passed')
  await p.close()
 }
}finally{await browser.close()}
