// STDO_PREFIX=/absolute/private/preview CHROMIUM_PATH=/path/to/chromium node --test tests/handoff-browser.mjs
import assert from 'node:assert/strict'
import {execFileSync, spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync, readFileSync, readdirSync, realpathSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {test} from 'node:test'
import {chromium} from 'playwright'

test('keyboard review cancels cleanly, creates one G7 ticket and recovers it after reload',async t=>{
  const prefix=process.env.STDO_PREFIX
  assert(prefix,'Select the private Builder installation with STDO_PREFIX')
  // Never reuse STDO_G7_SANDBOX or connect to an existing preview.
  const target=join(realpathSync(mkdtempSync(join(tmpdir(),'g7-browser-'))),'demo')
  const show=()=>execFileSync(join(prefix,'bin/stdo-builder'),['show',target],{encoding:'utf8'})
  const server=spawn(process.execPath,['code/preview.mjs','--serve'],{
    cwd:new URL('../',import.meta.url),env:{...process.env,STDO_G7_SANDBOX:target,PORT:'0'},
    stdio:['ignore','pipe','inherit']
  })
  t.after(()=>server.kill())
  const [output]=await once(server.stdout,'data',{signal:AbortSignal.timeout(15000)})
  const url=String(output).match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
  t.after(()=>browser.close())
  const page=await browser.newPage({serviceWorkers:'block'})
  page.setDefaultTimeout(12000)
  const actions=[],errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.on('request',r=>{
    if(r.method()==='POST'&&r.url()===url+'api/handoff') actions.push(r.postDataJSON().action)
    else if(r.method()!=='GET'||r.url()!==url) errors.push(r.url())
  })
  const button=name=>page.getByRole('button',{name,exact:true})
  const activate=async name=>{
    const control=button(name)
    await control.click({trial:true})
    await control.focus()
    await page.keyboard.press('Enter')
  }
  const review=()=>page.getByRole('dialog').innerText()
  await page.goto(url)
  await activate('App Builder')
  await activate('Run & save')
  await activate('Review build')
  await button('Create test ticket').click({trial:true})
  const offered=await review()
  assert(offered.includes(target))
  assert.match(offered,/USD 4,250\.00 due Tuesday 10 March 2026/)
  await activate('Cancel')
  assert.match(show(),/^No ticket is on the board\./)

  await activate('Review build')
  await activate('Create test ticket')
  await button('Close review').waitFor()
  const backlog=join(target,'.ai-workspace/tickets/backlog')
  const files=readdirSync(backlog)
  assert.equal(files.length,1)
  const ticket=files[0].slice(0,-3)
  const exact=readFileSync(join(backlog,files[0]),'utf8').trimEnd()
  assert(offered.includes(exact))
  assert((await review()).includes(ticket))
  assert(show().includes('- '+ticket+': backlog'))
  await activate('Close review')
  await activate('Review build')
  await button('Close review').waitFor()
  assert((await review()).includes(ticket))
  await page.reload()
  await activate('App Builder')
  await activate('Review build')
  await button('Close review').waitFor()
  assert((await review()).includes(ticket))
  assert.deepEqual(readdirSync(backlog),files)
  assert.deepEqual(actions,['inspect','prepare','inspect','prepare','submit','inspect','inspect'])
  assert.deepEqual(errors,[])
  console.log('Recovered',ticket,'in',target)
})
