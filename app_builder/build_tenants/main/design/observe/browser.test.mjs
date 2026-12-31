import test from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import {start} from './server.mjs'
import {inputs} from './project.mjs'
import {makeOwner,lines} from './reader.mjs'

const ready=(p,which,step,status)=>p.locator('#'+which+'[data-step='+step+'][data-state='+status+']').waitFor()
const saved=page=>page.evaluate(()=>({...localStorage}))
async function key(p,id,button){
  const control=p.locator('#'+id+' .'+button)
  await control.focus()
  await p.keyboard.press('Enter')
}
async function checkA11y(p){
  const {violations}=await new AxeBuilder({page:p}).analyze()
  assert.deepEqual(violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),[])
}

for(const width of [1260,375])test('Two private routes, keyboard, recheck on restart and no authority in storage · '+width,async t=>{
  const server=await start()
  t.after(server.close)
  const browser=await chromium.launch()
  t.after(()=>browser.close())
  const context=await browser.newContext({viewport:{width,height:910},reducedMotion:'reduce'})
  let p=await context.newPage()
  const errors=[]
  context.on('weberror',e=>errors.push(e.error().message))
  p.setDefaultTimeout(5000)
  await p.goto(server.origin)
  for(const id of ['first','second']){
    await ready(p,id,'finding','local')
    await key(p,id,'grant')
    await p.locator('#'+id+' .grant').getByText('Withdraw access').waitFor()
    await key(p,id,'primary')
    await ready(p,id,'evidence','supported')
    assert.equal(await p.locator('#'+id+' .back').evaluate(e=>e===document.activeElement),true)
  }
  const terminal=makeOwner(inputs())
  terminal.grant('first',true)
  const cli=terminal.connect('first')
  const answer=lines(await cli.read(cli.move(cli.initial,'inspect')))
  for(const id of ['first','second'])assert.deepEqual(await p.locator('#'+id+' .result > *').allTextContents(),answer)
  assert.ok(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))
  await checkA11y(p)
  if(process.env.MV_IMAGES)await p.screenshot({path:process.env.MV_IMAGES+'/observe-'+width+'.png',fullPage:true})
  const addresses=await saved(p)
  assert.equal(Object.keys(addresses).length,2)
  for(const value of Object.values(addresses)){
    const mark=JSON.parse(value)
    assert.deepEqual(Object.keys(mark),['identity','step'])
    assert.match(mark.identity,/^[0-9a-f]{64}$/)
    assert.equal(mark.step,'evidence')
  }
  await key(p,'second','grant')
  await ready(p,'second','evidence','withheld')
  assert.deepEqual(await saved(p),addresses)
  await p.close()
  p=await context.newPage()
  p.setDefaultTimeout(5000)
  await p.goto(server.origin)
  await ready(p,'first','evidence','supported')
  await ready(p,'second','evidence','withheld')
  assert.doesNotMatch(await p.locator('#second').innerText(),/P\.in|G7|1352|R@3|run-51|binding/)
  await checkA11y(p)
  for(const [id,previous] of [['first','wrong'],['second','binding']]){
    await key(p,id,'back')
    await ready(p,id,'finding','local')
    await key(p,id,'back')
    await ready(p,id,'origin','local')
    assert.equal(await p.locator('#'+id+' h3').innerText(),'Returned to '+previous)
  }
  await p.evaluate(m=>localStorage.setItem('mv-observe/1/first',m),addresses['mv-observe/1/second'])
  await p.reload()
  await p.locator('#first .primary').getByText('Reset view').waitFor()
  assert.doesNotMatch(await p.locator('#first').innerText(),/G7|P\.in|binding/)
  assert.deepEqual(errors,[])
})

test('A new server on the same origin restores addresses without rights. Tab order reaches both panels.',async t=>{
  let server=await start()
  t.after(()=>server.close())
  const browser=await chromium.launch()
  t.after(()=>browser.close())
  const p=await browser.newPage()
  p.setDefaultTimeout(5000)
  await p.goto(server.origin)
  for(const id of ['first','second']){
    await ready(p,id,'finding','local')
    for(const button of ['grant','back','primary']){
      await p.keyboard.press('Tab')
      assert.equal(await p.locator('#'+id+' .'+button).evaluate(e=>e===document.activeElement),true)
      if(button==='back')continue
      await p.keyboard.press('Enter')
      if(button==='grant')await p.locator('#'+id+' .grant').getByText('Withdraw access').waitFor()
      else await ready(p,id,'evidence','supported')
    }
  }
  await key(p,'second','grant')
  await ready(p,'second','evidence','withheld')
  const before=await saved(p)
  const port=Number(new URL(server.origin).port)
  await server.close()
  server=await start(port)
  await p.reload()
  for(const id of ['first','second'])await ready(p,id,'evidence','withheld')
  assert.deepEqual(await saved(p),before)
  await key(p,'second','grant')
  await ready(p,'second','evidence','supported')
  await ready(p,'first','evidence','withheld')
})

test('A late reply cannot replace withdrawal. Obsolete requests offer recheck.',async t=>{
  const entered=Promise.withResolvers(),gate=Promise.withResolvers()
  const server=await start(0,inputs(),()=>{entered.resolve();return gate.promise})
  t.after(server.close)
  const browser=await chromium.launch()
  t.after(()=>browser.close())
  const p=await browser.newPage()
  p.setDefaultTimeout(5000)
  await p.goto(server.origin)
  await ready(p,'first','finding','local')
  await key(p,'first','grant')
  await p.locator('#first .grant').getByText('Withdraw access').waitFor()
  const stale=p.waitForResponse(r=>r.status()===409)
  await key(p,'first','primary')
  await entered.promise
  await key(p,'first','grant')
  await ready(p,'first','finding','local')
  gate.resolve()
  await stale
  await key(p,'first','primary')
  await ready(p,'first','evidence','withheld')
  assert.doesNotMatch(await p.locator('#first').innerText(),/P\.in|G7|1352/)
  await p.route('**/observe',route=>route.fulfill({status:409,body:'{}'}),{times:1})
  await key(p,'first','back')
  await p.getByText('Check again',{exact:true}).waitFor()
  await key(p,'first','primary')
  await ready(p,'first','evidence','withheld')
})

test('Missing and changed evidence leave both return routes intact',async t=>{
  const browser=await chromium.launch()
  t.after(()=>browser.close())
  for(const [relation,reason] of [[null,'unresolved'],['{}','conflict']]){
    const server=await start(0,{...inputs(),relation})
    t.after(server.close)
    const p=await browser.newPage()
    p.setDefaultTimeout(5000)
    await p.goto(server.origin)
    for(const id of ['first','second']){
      await ready(p,id,'finding','local')
      await key(p,id,'grant')
      await p.locator('#'+id+' .grant').getByText('Withdraw access').waitFor()
      await key(p,id,'primary')
      await ready(p,id,'evidence',reason)
      assert.doesNotMatch(await p.locator('#'+id).innerText(),/P\.in|G7|1352/)
      await key(p,id,'back')
      await ready(p,id,'finding','local')
      await key(p,id,'back')
      await ready(p,id,'origin','local')
    }
  }
})
