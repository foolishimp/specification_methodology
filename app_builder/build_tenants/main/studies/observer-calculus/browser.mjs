// Exercise the delivered offline bytes. Compare both renderers with the retained
// observations, independently of the report's own formatting function.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright'

const evidence = JSON.parse(readFileSync(new URL('evidence/trial.json',import.meta.url)))
const browser = await chromium.launch({headless:true})
const errors = []
const unit = n => n === null ? 'unknown' : n+' kwh'
const time = t => ({300:'12:05',360:'12:06',420:'12:07'})[t]
try {
  for (const width of [1280,390]) {
    const page = await browser.newPage({viewport:{width,height:900},offline:true,reducedMotion:'reduce'})
    page.on('request',r => {if (!r.url().startsWith('file:')) errors.push(r.url())})
    page.on('pageerror',e => errors.push(e.message))
    await page.goto(new URL('index.html',import.meta.url).href)
    await page.locator('summary').first().press('Enter')
    for (const row of evidence.knowledge) {
      await page.selectOption('#coverage', String(row.coverageAt ?? 'none'))
      await page.locator('[data-t="'+row.time+'"]').press('Space')
      const original = row.original
      const expected = [time(row.time),original.decision,row.retrospective.decision,
                        unit(original.kWh),unit(original.regionalKWh)]
      const column = {300:0,360:1,420:2}[row.time]
      const table = await page.locator('#textRows tr').nth(column).locator('td').allTextContents()
      const marks = await page.locator('#line text').allTextContents()
      assert.deepEqual(table.map(s=>s.toLowerCase()),expected)
      assert.deepEqual(marks.slice(4+column*5,9+column*5),table)
      assert.deepEqual(await page.locator('#cards strong').allTextContents(),[table[1],table[2],table[4]])
      const f = evidence.comparison.frames[column]
      const panes = await page.locator('#panes strong').allTextContents()
      assert.deepEqual(panes.map(s=>s.toLowerCase()),[f.original,f.alternative,f.independent].map(v=>v.decision))
    }
    const fits = () => page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)
    assert.ok(await fits())
    await page.locator('#mapTab').press('Enter')
    assert.equal(await page.locator('#list button').count(),19)
    assert.equal(await page.locator('#items details').count(),49)
    await page.locator('#entry select').selectOption('observed')
    assert.ok(await page.locator('#items details').count() < 49)
    await page.locator('#search').fill('P15')
    assert.equal(await page.locator('#items details').count(),18)
    await page.locator('#items summary').first().press('Enter')
    assert.ok(await page.locator('#items code').first().isVisible())
    await page.getByRole('button',{name:/^M10 /}).click()
    assert.equal(await page.locator('#list button').count(),13)
    assert.equal(await page.locator('#items details').count(),202)
    assert.ok(await fits())
    await page.locator('#search').fill('no such model')
    assert.equal(await page.locator('#list button').count(),0)
    await page.locator('#patterns').click()
    await page.locator('#runTab').click()
    assert.ok(await page.locator('#run').isVisible())
    await page.close()
    console.log('Offline timeline, text, map and evidence navigation passed at width',width)
  }
  assert.deepEqual(errors,[])
  console.log('Chromium',browser.version(),'no external requests or page errors')
} finally {
  await browser.close()
}
