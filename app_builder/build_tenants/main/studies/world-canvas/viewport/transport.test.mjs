import test from 'node:test'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js'
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import {serve} from './server.mjs'

test('one backend with no viewers, the MCP reader, two panes, reconnect and stale replies',async t=>{
  const service=await serve()
  const url=service.url
  t.after(()=>service.close())
  assert.equal(service.calls(),26)
  const uri=q=>url+'read?'+encodeURIComponent(JSON.stringify(q))
  const ask=async q=>(await fetch(uri(q))).json()
  const q={run:'original',mode:'links',page:1}
  const a=await ask(q),b=await ask({...q,run:'omission'})
  assert.equal(a.focus.count,18)
  assert.equal(b.focus.count,17)
  assert.equal((await fetch(uri({...q,mode:'run'}))).status,400)
  assert.equal((await fetch(uri(q),{method:'POST'})).status,404)
  assert.equal((await fetch(new URL('/',url))).status,404)
  assert.equal((await fetch(uri(q),{headers:{Origin:'https://example.invalid'}})).status,404)
  assert.doesNotMatch(JSON.stringify(a),/Users|definition_sha|sectionBody/)
  const client=new Client({name:'viewport-proof',version:'1.0'})
  await client.connect(new StdioClientTransport({command:process.execPath,
    args:[fileURLToPath(new URL('mcp.mjs',import.meta.url))],env:{MULTIVERSE_WINDOW_URL:url}}))
  t.after(()=>client.close())
  assert.deepEqual((await client.listTools()).tools.map(x=>x.name),['read_view'])
  const mcp=async question=>JSON.parse((await client.callTool({name:'read_view',arguments:question})).content[0].text)
  assert.deepEqual(await mcp(q),a)
  assert.deepEqual(await mcp({...q,run:'omission'}),b)
  const browser=await chromium.launch({headless:true})
  t.after(()=>browser.close())
  const errors=[]
  const ctx=await browser.newContext({viewport:{width:1270,height:830},reducedMotion:'reduce'})
  const p=await ctx.newPage()
  p.setDefaultTimeout(3500)
  p.on('pageerror',e=>errors.push(e.message))
  let delayed=false
  await p.route('**/*',async route=>{
    const target=route.request().url()
    if(!target.startsWith(url)){errors.push(target);return route.abort()}
    if(target.startsWith(url+'read?') && delayed){
      const request=JSON.parse(decodeURIComponent(target.split('?')[1]))
      if(request.mode==='trace'){
        delayed=false
        await new Promise(resolve=>setTimeout(resolve,300))
      }
    }
    await route.continue().catch(()=>{})
  })
  const first=p.locator('.pane').first(),second=p.locator('.pane').nth(1)
  const btn=(name,root=p)=>root.getByRole('button',{name,exact:true})
  const click=(name,root)=>btn(name,root).click()
  const audit=async()=>{
    const {violations}=await new AxeBuilder({page:p}).analyze()
    assert.deepEqual(violations.map(v=>[v.id,v.nodes[0]?.target,v.nodes[0]?.failureSummary]),[])
  }
  await p.goto(url)
  await p.locator('.zone').first().waitFor()
  assert.equal(await p.locator('.zone').count(),6)
  await audit()
  await click('Top down')
  await p.locator('[data-zone=builder]').click()
  await p.locator('.plot').first().waitFor()
  assert.ok(await p.locator('.plot').count()<=16)
  await p.locator('.field').focus()
  await p.keyboard.press('ArrowLeft')
  await p.locator('.plot').first().waitFor()
  await click('Show all')
  await p.locator('.zone').first().waitFor()
  await click('Split')
  await click('Trace',second)
  await second.locator('.peer').first().waitFor()
  assert.equal(await first.locator('.zone').count(),6)
  await click('World',second)
  await click('Isometric',second)
  assert.equal(await btn('Isometric',first).count(),1)
  await click('Trace',second)
  await second.locator('.peer').first().waitFor()
  assert.equal(await second.locator('.peer').count(),5)
  await click('Close split')
  await click('Compare omission')
  await second.locator('.peer').first().waitFor()
  assert.match(await first.locator('.origin').innerText(),/18 sections/)
  assert.match(await second.locator('.origin').innerText(),/17 sections/)
  const peer=first.locator('.peer').filter({hasText:'Effect membrane'})
  assert.equal(await second.locator('.peer').filter({hasText:'Effect membrane'}).count(),0)
  const kept=await second.innerText()
  await peer.click()
  await first.getByRole('heading',{name:'Effect membrane'}).waitFor()
  assert.equal(await second.innerText(),kept)
  await click('Locate selection',first)
  await first.locator('.plot[aria-pressed=true]').waitFor()
  await click('Back',first)
  await first.getByRole('heading',{name:'Effect membrane'}).waitFor()
  await click('Back',first)
  await peer.waitFor()
  await audit()
  await click('Find',second)
  await second.getByRole('searchbox').fill('write code')
  const evaluation=second.locator('.peer').filter({hasText:'evaluation'})
  await evaluation.click()
  await second.locator('.origin').waitFor()
  assert.match(await second.locator('.origin').innerText(),/18 sections/)
  await click('Close split')
  delayed=true
  const pending=p.waitForRequest(r=>r.url().startsWith(url+'read?')&&decodeURIComponent(r.url()).includes('"trace"'))
  await click('Trace')
  await pending
  await click('World')
  await p.waitForTimeout(400)
  assert.equal(delayed,false)
  assert.equal(await p.locator('.zone').count(),6)
  await p.setViewportSize({width:390,height:844})
  await click('Light mode')
  await p.locator('.zone').first().waitFor()
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await audit()
  await p.reload()
  await p.locator('.zone').first().waitFor()
  await browser.close()
  assert.deepEqual(errors,[])
  assert.deepEqual(await mcp(q),a)
  assert.equal(service.calls(),26)
})
