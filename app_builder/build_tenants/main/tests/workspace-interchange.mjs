// Real stdio and a small MCP Apps host. No live assistant, browser profile or model.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import {build} from 'esbuild'
import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js'
import {RESOURCE_MIME_TYPE as mime} from '@modelcontextprotocol/ext-apps/server'
import {chromium,webkit} from 'playwright'
import comparison from '../../../examples/sidecar-calculus/comparison.json' with {type:'json'}

const uri='ui://multiverse/workspace.html'
const caps={extensions:{'io.modelcontextprotocol/ui':{mimeTypes:[mime]}}}
const button=(p,name)=>p.getByRole('button',{name,exact:true})
const press=(p,name)=>button(p,name).press('Enter')
const ready=(p,label)=>p.getByText(label,{exact:true}).waitFor()
const script=(await build({stdin:{resolveDir:process.cwd(),contents:`
  import {AppBridge,PostMessageTransport} from '@modelcontextprotocol/ext-apps/app-bridge'
  window.embed=async({html,launch,relay})=>{
    const frame=document.querySelector('iframe'), target=frame.contentWindow
    const bridge=new AppBridge(null,{name:'Workspace test',version:'1'},relay?{serverTools:{}}:{},
      {hostContext:{displayMode:'inline',theme:'light'}})
    bridge.oncalltool=params=>window.relay(params)
    bridge.oninitialized=async()=>{
      await bridge.sendToolInput({arguments:{}})
      await bridge.sendToolResult(launch)
    }
    await bridge.connect(new PostMessageTransport(target,target))
    frame.srcdoc=html
  }`},bundle:true,write:false})).outputFiles[0].text

async function start(t,embedded,relay=true){
  const client=new Client({name:'workspace-test',version:'1'},{capabilities:embedded?caps:{}})
  t.after(()=>client.close())
  await client.connect(new StdioClientTransport({command:process.execPath,
    args:[process.env.MV_TEST_SIDECAR??resolve('code/executive/mcp/server.mjs'),'--sidecar'],env:{},stderr:'pipe'}))
  const tools=(await client.listTools()).tools
  const call=(op,args={})=>client.callTool({name:'multiverse_sidecar_'+op,arguments:args})
  const launch=await call('open')
  assert.equal(!!launch.isError,false)
  const url=launch.structuredContent.url
  const browser=await (process.env.MV_SIDECAR_WEBKIT?webkit.launch():chromium.launch({executablePath:process.env.CHROMIUM_PATH}))
  const context=await browser.newContext({viewport:{width:embedded?408:1250,height:860},reducedMotion:'reduce'})
  const page=await context.newPage()
  const errors=[],wire=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(5500)
  t.after(async()=>{await browser.close();assert.deepEqual(errors,[])})
  if(!embedded){
    assert.equal(tools.length,4)
    page.on('request',r=>{
      if(r.method()==='POST')wire.push(r.postDataJSON())
      if(!r.url().startsWith(new URL(url).origin+'/'))errors.push('Unexpected network')
    })
    await page.goto(url)
    return {page,p:page,call,url,wire}
  }
  assert.equal(tools.find(t=>t.name.endsWith('_open'))._meta?.ui?.resourceUri,uri)
  assert.deepEqual(tools.find(t=>t.name.endsWith('_exchange'))._meta?.ui?.visibility,['app'])
  assert.deepEqual((await client.listResources()).resources.map(r=>r.uri),[uri])
  const [resource]=(await client.readResource({uri})).contents
  assert.equal(resource.mimeType,mime)
  assert.ok(!resource.text.includes(new URL(url).hash.slice(1)))
  assert.deepEqual(resource._meta.ui.csp.connectDomains,[])
  await page.exposeFunction('relay',async params=>{
    assert.equal(params.name,'multiverse_sidecar_exchange')
    wire.push(params.arguments.input)
    return client.callTool(params)
  })
  await page.route('http://127.0.0.1/host',route=>route.fulfill({contentType:'text/html',
    body:'<style>body{margin:0}iframe{border:0;width:100%;height:100%}</style><iframe sandbox="allow-scripts allow-forms allow-downloads"></iframe>'}))
  await page.goto('http://127.0.0.1/host')
  page.on('request',r=>errors.push('Unexpected resource request '+r.method()))
  await page.addScriptTag({content:script})
  await page.evaluate(args=>window.embed(args),{html:resource.text,launch,relay})
  return {page,p:page.frameLocator('iframe'),call,url,wire}
}

const cases=[
  ['The build chain','Can replay change a saved project?','Move one step','Observe storage'],
  ['Oil and power','Application structure','Available stock','Ledger proposal']
]
const visit=p=>p.locator('.pv-work').evaluate(el=>{
  const map=el.querySelector('#project-map')
  return {title:el.querySelector('.pv-inspector h2')?.textContent??el.querySelector('h2').textContent,
    camera:map?.innerHTML,top:el.ownerDocument.defaultView.scrollY,
    focus:el.ownerDocument.activeElement.dataset.place}
})
for(const embedded of [false,true])for(const [name,subject,other,origin] of cases){
  test('T-024 · '+(embedded?'MCP App':'browser')+' · '+name,async t=>{
    const {page,p,call,url,wire}=await start(t,embedded)
    await p.getByRole('heading',{name:'Projects',exact:true}).waitFor()
    await button(p,'Create project').waitFor()
    if(process.env.MV_INTERCHANGE_PROOF)await page.screenshot({path:resolve(process.env.MV_INTERCHANGE_PROOF,
      (embedded?'sidecar':'browser')+'-entry.png')})
    assert.equal(await button(p,'Trace').count(),0)
    assert.equal(wire.length,0)
    await press(p,'World Builder')
    await p.locator('#world-manager').waitFor()
    await p.locator('#projects-open').click()
    await press(p,'Start '+name)
    await press(p,'Connect to conversation')
    await ready(p,'Nothing shared')
    assert.ok((await call('selection')).isError)
    const attempt=await fetch(new URL('/pair',url),{method:'POST',headers:{Origin:new URL(url).origin,'Content-Type':'application/json'},
      body:JSON.stringify({key:new URL(url).hash.slice(1),project:'0'.repeat(64)})})
    assert.equal(attempt.status,409)
    await press(p,'Share selection')
    await ready(p,'Selection shared')
    await p.locator('.pv-links button').filter({hasText:other}).first().press('Enter')
    await press(p,'Zoom in')
    const before=await visit(p)
    assert.equal(before.title,other)
    const {id,point,project}=(await call('selection')).structuredContent
    assert.equal(point.title,subject)
    assert.equal(point.via.title,origin)
    if(name==='The build chain'){
      assert.deepEqual(point.ref,{model:'multiverse',revision:'2',item:'answer'})
      assert.equal(point.via.origin.revision,'2')
    }
    assert.equal(point.workspace,'projects')
    assert.equal(project,wire[0].project)
    assert.deepEqual(Object.keys(wire[0]).sort(),['key','project'])
    const receipt=(await call('cite',{id,index:0})).structuredContent
    await ready(p,'Evidence ready')
    const position=await p.locator('.sc-label').boundingBox()
    assert.ok(position.y>=0&&position.y+position.height<=860)
    if(process.env.MV_INTERCHANGE_PROOF)await page.screenshot({path:resolve(process.env.MV_INTERCHANGE_PROOF,
      (embedded?'sidecar':'browser')+'-citation-'+point.ref.model+'.png')})
    assert.deepEqual(await visit(p),before)
    assert.equal(await p.getByRole('dialog').count(),0)
    assert.equal((await call('show',receipt)).structuredContent.requested,true)
    const dialog=p.getByRole('dialog',{name:'Cited evidence'})
    await dialog.getByText(point.evidence[0].detail,{exact:true}).waitFor()
    await press(dialog,'Back')
    await ready(p,'Evidence viewed')
    assert.deepEqual(await visit(p),before)
    assert.ok((await call('show',receipt)).isError)
    assert.equal(wire.filter(m=>m.type==='share').length,1)
    assert.equal(wire.filter(m=>m.type==='ack').length,3)
    assert.ok(!JSON.stringify(wire).includes('"trail":'))
    assert.ok(!JSON.stringify(wire).includes('"query":'))
    assert.ok(await p.locator('body').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    if(process.env.MV_INTERCHANGE_PROOF){
      const path=resolve(process.env.MV_INTERCHANGE_PROOF,(embedded?'sidecar':'browser')+'-'+point.ref.model)
      writeFileSync(path+'.png',await page.screenshot())
    }
    await press(p,'Withdraw')
    await ready(p,'Share withdrawn')
    assert.ok((await call('selection')).isError)
    await press(p,'Disconnect')
    await ready(p,'Disconnected')
    const observed=wire.flatMap(m=>m.type&&m.type!=='poll'?[m.type]:[])
    const form=comparison.forms.find(f=>f.outcome==='show')
    assert.deepEqual(observed,form.steps.flatMap(([, ,cmd])=>cmd?[cmd]:[]))
  })
}

for(const embedded of [false,true]){
  test('The STDO starter shares its precise 3.3.5 source by MCP · '+(embedded?'panel':'browser'),async t=>{
    const {p,call}=await start(t,embedded)
    await press(p,'Start STDO investigation')
    await press(p,'Connect to conversation')
    await ready(p,'Nothing shared')
    assert.ok((await call('selection')).isError)
    await press(p,'Share selection')
    await ready(p,'Selection shared')
    const {id,point}=(await call('selection')).structuredContent
    assert.deepEqual(point.ref,{model:'stdo-method',revision:'2',item:'work-authority'})
    assert.equal(point.evidence[0].source,'stdo://releases/v3.3.5/standards/TICKETS.md · Execution contract admission')
    const receipt=(await call('cite',{id,index:0})).structuredContent
    await ready(p,'Evidence ready')
    assert.equal((await call('show',receipt)).structuredContent.requested,true)
    const dialog=p.getByRole('dialog',{name:'Cited evidence'})
    await dialog.getByText(point.evidence[0].source,{exact:true}).waitFor()
    await press(dialog,'Back')
    await ready(p,'Evidence viewed')
    await press(p,'Withdraw')
    await ready(p,'Share withdrawn')
    assert.ok((await call('show',receipt)).isError)
  })
}

test('The embedded workspace saves and resumes in the panel, preserves a share on Save and drops it on exit',async t=>{
  const {p,call}=await start(t,true)
  await press(p,'Start Sidecar calculus')
  await p.locator('.pv-inspector h2').filter({hasText:'Local Follow'}).waitFor()
  await press(p,'Connect to conversation')
  await press(p,'Share selection')
  await ready(p,'Selection shared')
  const before=(await call('selection')).structuredContent
  assert.deepEqual(before.point.ref,{model:'sidecar-study',revision:'2',item:'follow'})
  await press(p,'Save')
  await p.locator('.pv-saved').waitFor()
  const after=(await call('selection')).structuredContent
  assert.deepEqual(after,before)
  await press(p,'Projects')
  await p.getByRole('heading',{name:'Saved in this panel'}).waitFor()
  assert.ok((await call('cite',{id:before.id,index:0})).isError)
  await p.getByRole('button',{name:/^Open Sidecar calculus/}).press('Enter')
  await p.locator('.pv-inspector h2').filter({hasText:'Local Follow'}).waitFor()
  assert.equal(await button(p,'Share selection').count(),0)
  await press(p,'Back')
  await p.locator('.pv-inspector h2').filter({hasText:'Show me'}).waitFor()
})

test('The sandbox runs World Builder and App Builder without sending the design to the host',async t=>{
  const {p,wire}=await start(t,true)
  await press(p,'World Builder')
  await p.locator('#world-manager').click()
  await p.locator('#world-sample').click()
  await p.locator('#world-sample-settlement').click()
  await p.locator('#world-save').click()
  await p.locator('#world-compose').click()
  await p.locator('#world-app-name').fill('Private settlement draft')
  await p.locator('#world-create').click()
  await p.locator('.world-app').first().waitFor()
  await p.locator('.world-app-run').first().click()
  assert.match(await p.locator('.world-app').first().innerText(),/matches/i)
  assert.equal(wire.length,0)
})

test('A host without tool relay offers local exploration and leaves the browser invitation usable',async t=>{
  const {page,p,wire,url}=await start(t,true,false)
  await p.getByRole('alert').filter({hasText:'Host unavailable'}).waitFor()
  await press(p,'Start Oil and power')
  await p.locator('.pv-inspector h2').waitFor()
  assert.equal(await button(p,'Connect to conversation').count(),0)
  assert.deepEqual(wire,[])
  const other=await page.context().newPage()
  other.setDefaultTimeout(5000)
  await other.goto(url)
  await press(other,'Start Oil and power')
  await press(other,'Connect to conversation')
  await ready(other,'Nothing shared')
  await press(other,'Disconnect')
})

test('Panel recovery stays local and closing Trace withdraws the selection',async t=>{
  const {p,call,wire}=await start(t,true)
  await p.getByRole('heading',{name:'Pair with a conversation'}).waitFor()
  await press(p,'Explore Multiverse and oil')
  await p.getByRole('combobox',{name:'Application',exact:true}).selectOption('delivery-review')
  await press(p,'Trace')
  const d=p.getByRole('dialog',{name:'Trace evidence'})
  await press(d.locator('.trace-list'),'Agree a credit')
  await press(d,'Share selection')
  await ready(d,'Selection shared')
  const {id,point}=(await call('selection')).structuredContent
  assert.equal(point.app,'delivery-review')
  assert.equal(point.title,'Agree a credit')
  await press(d,'Save place')
  await press(d,'Remember here')
  await ready(d,'Place saved in this page until you close or reload it.')
  await press(d,'Close trace')
  assert.ok((await call('cite',{id,index:0})).isError)
  await press(p,'Resume')
  await ready(d,'Share withdrawn')
  assert.equal(await d.locator('.trace-selected h2').innerText(),'Agree a credit')
  assert.ok((await call('selection')).isError)
  assert.deepEqual(wire.filter(m=>m.type&&!['poll','ack'].includes(m.type)).map(m=>m.type),['share','withdraw'])
  assert.ok(!JSON.stringify(wire).includes('private-trace'))
  await press(d,'Close trace')
  await press(p,'Manage project')
  await press(p,'Close project')
  await p.getByRole('heading',{name:'Projects',exact:true}).waitFor()
})

test('Changing project membership revokes the old selection and a fresh invitation never restores it',async t=>{
  const {p,call}=await start(t,false)
  await press(p,'Start Sidecar calculus')
  await press(p,'Connect to conversation')
  await press(p,'Share selection')
  await ready(p,'Selection shared')
  const {id}=(await call('selection')).structuredContent
  await press(p,'Add models')
  await press(p,'Select all')
  await press(p,'Add 2 models')
  await p.locator('.sc-strip').getByText(/fresh link/).waitFor()
  assert.ok((await call('cite',{id,index:0})).isError)
  const result=await call('open')
  await p.goto(result.structuredContent.url)
  await press(p,'Connect to conversation')
  await ready(p,'Nothing shared')
  assert.ok((await call('selection')).isError)
  await press(p,'Disconnect')
})

// A portable project moves between two isolated profiles by file, with no
// conversation disclosure or authority to replace the reader's private work.
async function transferFile({p,page},file){
  const choose=page.waitForEvent('filechooser')
  await press(p,'Import JSON')
  await (await choose).setFiles({name:'shared.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(file))})
}
async function portableFile({p,page},label='Export project'){
  const start=page.waitForEvent('download')
  await press(p,label)
  const file=await start
  return JSON.parse(readFileSync(await file.path(),'utf8'))
}
for(const [name,subject,other] of cases){
  test('T-025 · share a named view by file and return privately · '+name,async t=>{
    const writer=await start(t,false)
    const {p}=writer
    await press(p,'Start '+name)
    await press(p,'Connect to conversation')
    await ready(p,'Nothing shared')
    await press(p,'Zoom in')
    const zoom=await p.locator('.pv-zoom span').innerText()
    await press(p,'Files')
    const clean=await portableFile(writer)
    assert.deepEqual(clean.views,[])
    assert.equal(clean.format,'multiverse.model-project/1')
    await press(p,'Share view')
    await p.getByLabel('View name').fill('Cancelled view')
    await press(p,'Cancel')
    assert.deepEqual(await portableFile(writer),clean)
    await press(p,'Share view')
    const title='First inspection'
    await p.getByLabel('View name').fill(title)
    const editor=p.locator('.pv-view-editor')
    assert.ok((await editor.innerText()).includes(subject))
    assert.ok((await editor.innerText()).includes(zoom))
    await press(p,'Add to project')
    const shared=await portableFile(writer)
    assert.equal(shared.views[0].name,title)
    assert.deepEqual(Object.keys(shared).sort(),['format','id','members','name','views'])
    await press(p,'Close')
    await press(p,'Save')
    await p.locator('.pv-saved').waitFor()
    await p.locator('.pv-links button').filter({hasText:other}).first().press('Enter')
    await p.getByRole('searchbox',{name:'Search project'}).fill('My private question')
    await press(p,'Files')
    assert.deepEqual(await portableFile(writer),shared)
    await press(p,'Update '+title)
    await press(p,'Confirm update')
    assert.notDeepEqual((await portableFile(writer)).views[0].selection,shared.views[0].selection)
    await press(p,'Retire '+title)
    await press(p,'Confirm retirement')
    assert.deepEqual(await portableFile(writer),clean)
    assert.ok((await writer.call('selection')).isError)
    assert.equal(writer.wire.filter(m=>m.type==='share').length,0)

    const reader=await start(t,true)
    const panel=reader.p
    await transferFile(reader,clean)
    await press(panel,'Open '+name+' · '+clean.id)
    await press(panel,'Connect to conversation')
    await ready(panel,'Nothing shared')
    await press(panel,'Zoom out')
    const search=panel.getByRole('searchbox',{name:'Search project'})
    await search.fill('Private reader marker')
    await press(panel,'Save')
    await panel.locator('.pv-saved').waitFor()
    await press(panel,'Files')
    const before=await portableFile(reader,'Export private copy')
    assert.equal(before.view.query,'Private reader marker')
    assert.equal(before.view.selection,null)
    await transferFile(reader,shared)
    await button(panel,'Visit '+title).waitFor()
    assert.ok(await panel.locator('.pv-dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    if(process.env.MV_INTERCHANGE_PROOF)await reader.page.screenshot({
      path:resolve(process.env.MV_INTERCHANGE_PROOF,'shared-'+shared.views[0].selection.model+'.png')})
    await button(panel,'Visit '+title).click()
    await panel.locator('.pv-inspector h2').filter({hasText:subject}).waitFor()
    assert.equal(await panel.locator('.pv-zoom span').innerText(),zoom)
    await press(panel,'Back')
    assert.equal(await search.inputValue(),'Private reader marker')
    await panel.locator('.pv-saved').waitFor()
    await press(panel,'Files')
    assert.deepEqual(await portableFile(reader,'Export private copy'),before)
    assert.deepEqual(await portableFile(reader),clean)
    assert.equal(reader.wire.filter(m=>m.type==='share').length,0)
    assert.ok((await reader.call('selection')).isError)
    assert.ok(!JSON.stringify(reader.wire).includes('Private reader marker'))
  })
}
