// Differential browser check. Both pages are ordinary offline builds.
// Compare the human-readable source record, the outcome and all selectable events.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
import {buildPage} from './build.mjs'

const baseline=process.argv[2]?pathToFileURL(process.argv[2]):new URL('../../dist/multiverse-lab/one-world/index.html',import.meta.url)
assert.equal(createHash('sha256').update(await readFile(baseline)).digest('hex'),
  '1171607a0ada15a61bdb549175a77ff298bd549a729c5d88151bc7ff1d4b2292','Expected frozen play-6f94fb0420d5fde3 HTML')
const candidate=pathToFileURL(await buildPage())
const browser=await chromium.launch({headless:true})
const errors=[]
let count=0
try{
  const pages=await Promise.all([baseline,candidate].map(async (url,index)=>{
    const page=await browser.newPage({reducedMotion:'reduce',colorScheme:index?'dark':'light'})
    page.setDefaultTimeout(4000)
    page.on('pageerror',e=>errors.push(e.message))
    await page.route(/^https?:/,r=>{errors.push(r.request().url());r.abort()})
    await page.goto(url.href)
    await page.getByRole('button',{name:'Skip prediction'}).click()
    return page
  }))
  const both=fn=>Promise.all(pages.map(fn))
  const set=(name,value)=>both(p=>p.getByRole('combobox',{name,exact:true}).selectOption(value))
  async function compare(position){
    const [oldView,newView]=await both(p=>p.locator('.inspector details pre').evaluate(pre=>({
      record:pre.textContent,
      outcome:document.querySelector('.scene-heading h3').textContent,
      events:Array.from(document.querySelectorAll('.timeline [role="button"]'),el=>el.getAttribute('aria-label')),
      relationships:Array.from(document.querySelectorAll('.relationship-controls button'),el=>el.textContent)
    })))
    assert.deepEqual(newView,oldView,JSON.stringify(position))
    count++
  }
  for(const trial of ['baseline','slow','immediate','early','withheld','restore']){
    await set('Read as','record')
    await set('Trial',trial)
    for(const policy of ['hard','wait']){
      await set('Read as','record')
      await set('Policy',policy)
      for(const reader of ['record','controller','desk','observer']){
        await set('Read as',reader)
        for(const time of ['17:00','17:08','17:32']){
          await both(p=>p.getByRole('button',{name:time,exact:true}).click())
          await compare({trial,policy,reader,time})
        }
      }
    }
  }
  await set('Read as','record')
  await set('Trial','builder')
  await compare('Builder entry')
  await both(p=>p.locator('.relationship-controls button').first().click())
  await compare('Builder relationship')
  // An existing export should reopen in the new UI without cached evidence.
  const [oldPage,newPage]=pages
  await oldPage.getByText('Arrangement',{exact:true}).click()
  const download=oldPage.waitForEvent('download')
  await oldPage.getByRole('button',{name:'Download arrangement'}).click()
  await newPage.getByRole('button',{name:'Arrangement'}).click()
  await newPage.locator('input[type=file]').setInputFiles(await (await download).path())
  const reopen=newPage.getByRole('button',{name:'Reopen local evidence'})
  await reopen.waitFor()
  assert.equal(await newPage.locator('.scene,.inspector,pre').count(),0)
  await reopen.click()
  await compare('Restored prior Builder arrangement')
  assert.deepEqual(errors,[])
  console.log(count,'before/after positions matched. No browser errors or network requests.')
}finally{await browser.close()}
