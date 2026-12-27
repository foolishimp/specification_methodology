import test from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import {setTimeout as wait} from 'node:timers/promises'
import {owner} from './owner.mjs'
import {serve} from './server.mjs'
import {bind} from './read.mjs'
import {staticSource} from './catalogue.mjs'

const input={id:'r1',position:'latest',window:{x:-1,y:-1,w:3,h:3}}

test('grant changes during a delayed read, invalid bindings, and exceeded budgets fail closed',async t=>{
  const project=owner()
  const session=bind(project.source)
  const hold=Promise.withResolvers()
  const delayed=session.deliver(input,hold.promise)
  session.replace(false)
  session.replace(true)
  hold.resolve()
  await assert.rejects(delayed,/Grant changed/)
  const server=await serve(project.source,session)
  t.after(()=>server.close())
  const url=q=>server.url+'read?'+encodeURIComponent(JSON.stringify(q))
  const get=async q=>await fetch(url(q))
  assert.equal((await fetch(server.url+'read?',{method:'POST'})).status,404)
  assert.equal((await fetch(new URL('/',server.url))).status,404)
  assert.equal((await fetch(url(input),{headers:{Origin:'https://example.invalid'}})).status,404)
  for(const bad of [{command:'run'},{position:1},{position:null},{grant:'other'},{caller:'other'},
    {window:{...input.window,w:9}},{budget:{items:17,bytes:9000}},{budget:{items:16,bytes:12289}}]){
    const response=await get({...input,...bad})
    assert.equal(response.status,400)
    assert.equal(await response.text(),'Observation unavailable')
  }
  session.replace(false)
  assert.equal((await get(input)).status,400)
  session.replace(true)
  assert.equal((await get(input)).status,200)
  assert.equal(project.audit().commits.length,0)
})

test('byte overflow coarsens detail or refuses one excessive record',()=>{
  const place={x:0,y:0,skin:'assembly',group:'trial'}
  const s=bind(staticSource(Array.from({length:6},(_,i)=>({...place,id:'s'+i,title:'x'.repeat(500)}))))
  const q={...input,position:null,budget:{items:16,bytes:1024}}
  const message=s.observe(q)
  assert.equal(message.reply.answer.view.kind,'summary')
  assert.equal(message.reply.answer.view.items[0].count,6)
  assert.ok(Buffer.byteLength(JSON.stringify(message))<=1024)
  assert.throws(()=>s.observe({...q,window:{...input.window,target:'s1'}}),/exceeds budget/)
})

test('two browser panes follow and pin through updates, pan, close and reconnect',async t=>{
  const project=owner()
  await project.tick()
  const service=await serve(project.source)
  t.after(()=>service.close())
  const browser=await chromium.launch({headless:true})
  t.after(()=>browser.close())
  const context=await browser.newContext({viewport:{width:1320,height:860},reducedMotion:'reduce'})
  const page=await context.newPage()
  page.setDefaultTimeout(5000)
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  let slow=false
  const captured=Promise.withResolvers()
  await page.route('**/*',async r=>{
    if(!r.request().url().startsWith(service.url)){errors.push('Off-site request');return r.abort()}
    if(slow&&r.request().url().includes('read?')&&
       JSON.parse(decodeURIComponent(r.request().url().split('?')[1])).position===2){
      slow=false
      const reply=await r.fetch()
      captured.resolve()
      await wait(275)
      return r.fulfill({response:reply}).catch(()=>{})
    }
    return r.continue().catch(()=>{})
  })
  await page.goto(service.url)
  const [a,b]=['A','B'].map(name=>page.getByRole('region',{name:'Window '+name}))
  const at=(pane,n)=>pane.getByText('Command '+n+' / 6',{exact:true}).waitFor()
  const click=(pane,name)=>pane.getByRole('button',{name,exact:true}).click()
  await at(a,1);await at(b,1)
  await project.tick()
  await at(a,2)
  await project.tick()
  await at(a,3)
  await at(b,1)
  slow=true
  await b.getByRole('combobox').selectOption('2')
  await captured.promise
  await b.getByRole('combobox').selectOption('3')
  await at(b,3)
  await wait(325)
  assert.match(await b.innerText(),/Command 3 \/ 6/)
  await b.getByRole('combobox').selectOption('1')
  await at(b,1)
  await click(a,'Pan right')
  await a.locator('[data-place=wind]').waitFor()
  await click(a,'Pan right')
  await a.locator('[data-place=port]').waitFor()
  assert.equal(await a.locator('[data-place=wind]').count(),0)
  assert.equal(await b.locator('[data-place=wind]').count(),1)
  await click(page,'Close split')
  await page.close()
  await project.tick();await project.tick();await project.tick()
  const before=project.audit()
  const reopened=await context.newPage()
  reopened.setDefaultTimeout(5000)
  await reopened.goto(service.url)
  const left=reopened.getByRole('region',{name:'Window A'})
  const right=reopened.getByRole('region',{name:'Window B'})
  await at(left,6);await at(right,1)
  await click(left,'Show copy')
  await left.locator('[data-place=east-u2]').waitFor()
  assert.match(await left.innerText(),/15,897/)
  assert.match(await right.innerText(),/15,894/)
  const audit=async()=>{
    const failures=(await new AxeBuilder({page:reopened}).analyze()).violations
    assert.deepEqual(failures.map(f=>[f.id,f.nodes[0]?.target,f.nodes[0]?.failureSummary]),[])
    assert.ok(await reopened.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  await audit()
  await click(reopened,'Dark mode')
  await reopened.setViewportSize({width:390,height:844})
  await audit()
  await reopened.reload()
  await at(left,6)
  assert.deepEqual(project.audit().commits,before.commits)
  assert.equal(project.audit().evaluations,3)
  assert.deepEqual(errors,[])
})
