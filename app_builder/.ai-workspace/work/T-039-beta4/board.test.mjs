import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const require=createRequire(new URL('../../../build_tenants/main/package.json',import.meta.url))
const {chromium}=require('playwright')
const {default:AxeBuilder}=require('@axe-core/playwright')
const read=file=>JSON.parse(readFileSync(new URL(file,import.meta.url)))
const valuations=read('../T-042-comparison/repaired/valuation.json')
const jobs=read('../T-048-capacity/recheck/capacity.json')
const history=read('../B-009-comparison/challenge.json').F2
const url=new URL('index.html',import.meta.url)
const browser=await chromium.launch()
try{
 for(const width of [1340,375]){
  const context=await browser.newContext({offline:true,viewport:{width,height:890}})
  const page=await context.newPage()
  const issues=[]
  page.on('pageerror',e=>issues.push(e.message))
  await page.goto(url.href)
  assert.equal(await page.locator('.row').count(),11)
  for(const [name,n] of [['waiting',3],['tested',8],['all',11]]){
    await page.locator('button[data-filter='+name+']').click()
    assert.equal(await page.locator('.row:visible').count(),n)
  }
  const links=await page.locator('a').evaluateAll(links=>links.map(a=>a.getAttribute('href')))
  for(const href of links){
    if(href.startsWith('#'))assert.equal(await page.locator(href).count(),1)
    else if(href!=='http://127.0.0.1:4186/')assert.ok(existsSync(fileURLToPath(new URL(href,url))),href)
  }
  assert.ok(await page.locator('img').evaluate(e=>e.complete&&e.naturalWidth>0))
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  const {violations}=await new AxeBuilder({page}).analyze()
  assert.deepEqual(violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),[])
  if(process.argv[2])await page.screenshot({path:process.argv[2]+'/board-'+width+'.png',fullPage:true})
  assert.equal(await page.locator('label[for=command]').innerText(),'Command 56 of 60')
  await page.locator('#command').focus()
  await page.keyboard.press('Home')
  for(const {n,status,bytes,items} of history.observations){
    if(n>1)await page.keyboard.press('ArrowRight')
    assert.equal(await page.locator('#commandNumber').innerText(),String(n))
    assert.equal(await page.locator('#bars span.selected').evaluate(s=>s.classList.contains('blocked')),status===400)
    const description=await page.locator('#size').innerText()
    if(status===400){
      assert.equal(history.originalSixStillReadable,200)
      assert.match(description,/Read refused/)
    }else{
      assert.ok(description.startsWith(bytes.toLocaleString('en-US')+' bytes'))
      assert.match(description,items===4?/Four placements/:/One summary/)
    }
  }
  for(const cut of ['early','waiting','later']){
    await page.selectOption('#cut',cut)
    const {local,value}=valuations[cut].answers
    assert.equal(await page.locator('#usd').innerText(),'USD '+(local/100).toLocaleString('en-US'))
    assert.equal(await page.locator('#aud').innerText(),value===null?'Pending':'AUD '+(value/100).toLocaleString('en-US'))
  }
  for(const key of ['shared','privateOutage','extra']){
    await page.selectOption('#pool',key)
    const fees=jobs[key].answer.records.find(r=>r.id==='Fees')
    const independent=jobs[key==='privateOutage'?key:'fees'].answer.records[0]
    assert.equal(await page.locator('#release').innerText(),'Tick '+fees.release)
    assert.equal(await page.locator('#without').innerText(),'Tick '+independent.release)
    const ticks=await page.locator('#ticks span').allTextContents()
    for(const [t,states] of jobs[key].answer.reservations.entries()){
      const [,holder,on]=states[key==='extra'?1:0]
      assert.equal(ticks[t],on?holder??'Idle':'Offline')
    }
  }
  assert.deepEqual(issues,[])
  await context.close()
  console.log(width,'offline task filters, local links, 60 keyboard positions, amount and scheduling records, no overflow or automated accessibility violations')
 }
}finally{await browser.close()}
