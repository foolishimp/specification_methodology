// C24 is an interactive diagram only. Never include its examples as jobs.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright'

const file=new URL('../../dist/multiverse-lab/world-model-layers/index.html',import.meta.url)
const digest=createHash('sha256').update(readFileSync(file)).digest('hex')
assert.equal(digest,'aa6c35241278101a42d2b23ec5e4f894e96847f3e2c65cae5b6f0ffe2b80d9c1')
const browser=await chromium.launch()
try{
  const page=await browser.newPage({offline:true})
  page.setDefaultTimeout(5000)
  const errors=[],external=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(r.url()!==file.href)external.push(r.url())})
  await page.goto(file.href)
  const click=selector=>page.locator(selector).click()
  for(const tab of ['layers','gas']){
    await click('nav [data-tab="'+tab+'"]')
    await click('[data-mode="table"]')
    const entry=page.locator('button.name').first()
    const key=await entry.getAttribute('data-go')
    await entry.click()
    assert.equal(await page.locator('.tile[aria-pressed=true]').getAttribute('data-go'),key)
  }
  await click('nav [data-tab="cities"]')
  const timeline=()=>page.locator('.eventLine h3').allTextContents()
  const observations=await timeline()
  assert.ok(observations.length>=3)
  const labels=new Set()
  for(const axis of ['ny','syd','utc']){
    await click('[data-axis="'+axis+'"]')
    labels.add((await page.locator('.eventLine strong').allTextContents()).join(' '))
    for(const [rule,result] of [['hard','Late for the original close'],['wait','Ready 32 minutes later'],['unknown','Eligibility unresolved']]){
      await click('[data-rule="'+rule+'"]')
      assert.equal(await page.locator('.verdict h3').innerText(),result)
      assert.deepEqual(await timeline(),observations)
    }
  }
  assert.equal(labels.size,3)
  await click('button.forward[data-target="close"]')
  assert.equal(await page.locator('.tile[aria-pressed=true]').getAttribute('data-go'),'close')
  assert.deepEqual(errors,[])
  assert.deepEqual(external,[])
  console.log(digest,'C24 diagram. Two table-to-tile links, three clocks by three rules, same events and return to close.')
}finally{await browser.close()}
