// From build_tenants/main run node studies/viewport-history/gestures.mjs [index.html]
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

const file = process.argv[2] ?? 'dist/multiverse-lab/viewport-history/index.html'
const browser = await chromium.launch({headless:true})
try {
  const page = await browser.newPage({
    offline:true, reducedMotion:'reduce', viewport:{width:1680,height:1050}
  })
  page.setDefaultTimeout(5000)
  await page.goto(pathToFileURL(file).href)
  const sky = id => page.locator(`[data-pane="${id}"] .sky`)
  const camera = id => sky(id).evaluate(el => el.dataset.camera.split(',').map(Number))
  const history = () => page.evaluate(() => {
    const key = Object.keys(localStorage).find(k => k.startsWith('multiverse.viewport-history.v1.'))
    return key ? JSON.parse(localStorage[key]) : {events:[]}
  })
  await sky('A').waitFor()
  await sky('B').waitFor()
  // Inspect cancellation after dispatch, including events stopped by the map.
  await page.evaluate(() => {
    window.samples = []
    for (const type of ['pointerdown','wheel','gesturestart','gesturechange','gestureend']) {
      window.addEventListener(type,e => window.samples.push(e),{capture:true,passive:true})
    }
  })
  const checks = []
  async function check(id, action, scale, input) {
    const other = id === 'A' ? 'B' : 'A'
    const prior = await history()
    const untouched = await camera(other)
    const [x,y,k] = await camera(id)
    const el = sky(id)
    const r = await el.boundingBox()
    const clientX = Math.round(r.x + r.width * .57)
    const clientY = Math.round(r.y + r.height * .46)
    await page.mouse.move(clientX,clientY)
    await input(clientX,clientY,el)

    // Let the 300 ms storage debounce finish after the last input sample.
    await page.waitForTimeout(500)
    await page.waitForFunction(node => node.dataset.moving === 'no',await el.elementHandle())
    const samples = await page.evaluate(() => window.samples.splice(0).map(e => e.defaultPrevented))
    assert.ok(samples.length && samples.every(Boolean),action + ' escaped the canvas')
    const [u,v,z] = await camera(id)
    assert.deepEqual(await camera(other),untouched,action + ' moved ' + other)
    assert.ok(Math.abs(z/k-scale) < .001,action + ' scale ' + z/k)
    if (scale === 1) {
      assert.ok((u-x)*k < -10 && (v-y)*k < -5,action)
    } else {
      // The world point under the off-centre pointer must stay under it.
      assert.ok(Math.abs((u-x)*z - (clientX-r.x-r.width/2)*(z/k-1)) < 1,action)
      assert.ok(Math.abs((v-y)*z - (clientY-r.y-r.height/2)*(z/k-1)) < 1,action)
    }
    const {space,events} = await history()
    assert.equal(events.length,prior.events.length+1,action)
    assert.deepEqual(events.slice(1),prior.events)
    assert.equal(events[0].kind,'Navigation')
    assert.deepEqual(events[0].space,space)
    if (prior.space) assert.deepEqual(space.panes[other],prior.space.panes[other])
    checks.push({id,action,prevented:samples.length,event:events[0].id,scale:z/k})
  }

  await check('A','middle drag',1,async (x,y) => {
    await page.mouse.down({button:'middle'})
    await page.mouse.move(x+48,y+26,{steps:8})
    await page.mouse.up({button:'middle'})
  })
  await check('B','scroll pan',1,async () => {
    for (let i=0;i<3;i++) await page.mouse.wheel(-9,-6)
  })
  await check('A','ctrl wheel',Math.exp(.27),async () => {
    await page.keyboard.down('Control')
    for (let i=0;i<3;i++) await page.mouse.wheel(0,-10)
    await page.keyboard.up('Control')
  })
  for (const scale of [1.2,1/1.2]) {
    await check('B',scale>1?'gesture in':'gesture out',scale,async (clientX,clientY,el) => {
      // Chromium has no native WebKit GestureEvent. Exercise the same DOM listeners.
      await el.evaluate((node,{clientX,clientY,scale}) =>
        [['gesturestart',1],['gesturechange',Math.sqrt(scale)],['gesturechange',scale],['gestureend',scale]]
          .forEach(([type,value]) => {
            const event = Object.assign(new Event(type,{bubbles:true,cancelable:true}),
              {clientX,clientY,scale:value})
            node.dispatchEvent(event)
          }),{clientX,clientY,scale})
    })
  }
  console.log(JSON.stringify({chromium:browser.version(),checks}))
} finally {
  await browser.close()
}
