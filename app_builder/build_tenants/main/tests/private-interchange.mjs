// Keep this host separate from the pinned build-chain study in workspace-interchange.mjs.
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
import {reopen} from './play-dialog.mjs'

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

async function start(t,embedded,scriptsOnly=false){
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
  const sandbox=scriptsOnly?'allow-scripts':'allow-scripts allow-forms allow-downloads'
  await page.route('http://127.0.0.1/host',route=>route.fulfill({contentType:'text/html',
    body:'<style>body{margin:0}iframe{border:0;width:100%;height:100%}</style><iframe sandbox="'+sandbox+'"></iframe>'}))
  await page.goto('http://127.0.0.1/host')
  page.on('request',r=>errors.push('Unexpected resource request '+r.method()))
  await page.addScriptTag({content:script})
  await page.evaluate(args=>window.embed(args),{html:resource.text,launch,relay:true})
  return {page,p:page.frameLocator('iframe'),call,wire}
}

async function portableFile({p,page},label){
  const start=page.waitForEvent('download')
  await press(p,label)
  const file=await start
  return JSON.parse(readFileSync(await file.path(),'utf8'))
}

if(process.env.MV_INDUCTION)for(const embedded of [false,true]){
  test('T-026 · local decisions stay out of shared evidence · '+(embedded?'MCP App':'browser'),async t=>{
    const {p,call,wire}=await start(t,embedded)
    await p.getByLabel('Project file').setInputFiles(process.env.MV_INDUCTION)
    await press(p,'Trace')
    const trace=p.getByRole('dialog',{name:'Trace evidence'})
    async function share(){
      await press(trace,'Share selection')
      await ready(trace,'Selection shared')
      return (await call('selection')).structuredContent
    }
    const before=await share()
    await press(trace,'Withdraw')
    await trace.getByText(/Share withdrawn/).first().waitFor()
    await press(trace,'Close trace')
    assert.ok((await call('selection')).isError)
    const shares=()=>wire.filter(m=>m.type==='share')
    const sent=shares().length
    await press(p,'Play simulation')
    const game=p.getByRole('dialog',{name:'Play simulation'})
    assert.equal(await button(game,'Save run').count(),0)
    await press(game,'Top down')
    assert.equal(await button(game,'Top down').getAttribute('aria-pressed'),'true')
    for(const name of ['Step','Step','Withhold answer','Fork at decision','Accept in simulation','Step','Isometric','Step','Step'])
      await press(game,name)
    await ready(game,'B is eligible')
    await press(game,'Trace B')
    const inspection=p.getByRole('dialog',{name:'Trace ticket B'})
    await press(inspection,'Slot input')
    await inspection.getByRole('combobox',{name:'Active limit'}).selectOption('unknown')
    assert.match(await inspection.innerText(),/Cannot calculate.*first-build/)
    await press(inspection,'Capacity rule')
    await button(inspection,'Back one source').press('Escape')
    await inspection.waitFor({state:'detached'})
    assert.ok(await button(game,'Trace B').evaluate(e=>e===e.ownerDocument.activeElement))
    await ready(game,'B is eligible')
    await press(game,'Change setup')
    await game.getByRole('combobox',{name:'Concurrent slots',exact:true}).selectOption('2')
    await press(game,'Start copy')
    await ready(game,'One slot available')
    await press(game,'Step')
    await ready(game,'B is eligible')
    await game.getByText(/First different event at tick 1/).waitFor()
    assert.equal(await button(game,'Save run').count(),0)
    assert.equal(await game.locator('input[type=file]').count(),0)
    assert.equal(shares().length,sent)
    assert.ok((await call('selection')).isError)
    await press(game,'Return to starting setup')
    assert.equal(await button(game,'Branch').getAttribute('aria-pressed'),'true')
    await ready(game,'B is eligible')
    await press(game,'Return to review')
    assert.equal(shares().length,sent)
    assert.ok((await call('selection')).isError)
    await press(p,'Trace')
    const after=await share()
    assert.ok(before.point)
    assert.deepEqual(after.point,before.point)
    await press(trace,'Withdraw')
    await trace.getByText(/Share withdrawn/).first().waitFor()
    assert.ok((await call('selection')).isError)
  })
}

for(const embedded of [false,true])test('T-026 · oil play is private in '+(embedded?'MCP App':'browser'),async t=>{
  const {p,call,wire}=await start(t,embedded)
  await p.getByLabel('Project file').setInputFiles(resolve('../../examples/self-evolution/challenge-project.json'))
  await p.getByRole('combobox',{name:'Application',exact:true}).selectOption('delivery-review')
  await press(p,'Play simulation')
  const trial=p.getByRole('dialog',{name:'Play simulation'})
  await press(trial,'Top down')
  await press(trial,'Step')
  await press(trial,'Step')
  await ready(trial,'At the cutoff')
  assert.doesNotMatch(await trial.innerText(),/18:07|18:15|17:55/)
  await press(trial,'Try earlier entry')
  assert.match(await trial.innerText(),/17:57/)
  assert.equal(await button(trial,'Save run').count(),0)
  assert.equal(await trial.locator('input[type=file]').count(),0)
  await press(trial,'Return to review')
  assert.equal(wire.filter(m=>m.type==='share').length,0)
  assert.ok((await call('selection')).isError)
})

for(const embedded of [false,true])test('T-026 · private examples from the workspace shelf · '+(embedded?'MCP App':'browser'),async t=>{
  const {p,call,wire}=await start(t,embedded)
  await press(p,'Play examples')
  const room=p.getByRole('dialog',{name:'Play examples'})
  assert.equal(await room.getByRole('combobox',{name:'Scenario',exact:true}).inputValue(),'queue')
  assert.equal(await room.getByText('Runner versions',{exact:true}).count(),0)
  await room.getByRole('combobox',{name:'Scenario',exact:true}).selectOption('handover')
  await press(room,'Top down')
  await room.getByText('Change handover',{exact:true}).press('Enter')
  await room.getByLabel('Lose the reply').check()
  await room.getByRole('combobox',{name:'Decision record'}).selectOption('wrong')
  await press(room,'Fork with changes')
  for(const name of ['Step','Step','Step','Step','Refuse in simulation','Step','Check decision record'])
    await press(room,name)
  await ready(room,'Escalation needed')
  assert.match(await room.innerText(),/does not match this case/)
  assert.equal(await room.locator('[type=file]').count(),0)
  assert.equal(await button(room,'Save run').count(),0)
  assert.equal(await button(room,'Connect to conversation').count(),0)
  await room.getByRole('combobox',{name:'Scenario',exact:true}).selectOption('shipment')
  await press(room,'Step')
  await press(room,'Return to projects')
  assert.ok(await button(p,'Play examples').evaluate(b=>b===b.ownerDocument.activeElement))
  await press(p,'Play examples')
  await room.getByRole('combobox',{name:'Scenario',exact:true}).selectOption('handover')
  await ready(room,'Ready to calculate')
  assert.equal(await button(room,'Branch').count(),0)
  await button(room,'Step').press('Escape')
  await room.waitFor({state:'detached'})
  assert.deepEqual(wire.filter(m=>m.type==='share'||m.type==='connect'),[])
  assert.ok((await call('selection')).isError)
})

for(const embedded of [false,true])test('T-026 · immediate re-entry is private · '+(embedded?'scripts-only panel':'browser'),async t=>{
  const {p,wire,call}=await start(t,embedded,true)
  const game=p.getByRole('dialog',{name:'Play examples'})
  const trace=p.getByRole('dialog',{name:'Trace ticket B'})
  await press(p,'Play examples')
  const scenario=game.getByLabel('Scenario',{exact:true})
  await scenario.selectOption('handover')
  await press(game,'Step')
  await reopen(game,'Return to projects',button(p,'Play examples'))
  assert.equal(await scenario.inputValue(),'queue')
  await press(game,'Top down')
  await press(game,'Step')
  await press(game,'Trace B')
  await press(trace,'Slot input')
  await reopen(trace,'Return to run',button(game,'Trace B'))
  assert.equal(await trace.getByRole('combobox',{name:'Active limit'}).count(),0)
  await press(trace,'Return to run')
  await trace.waitFor({state:'detached'})
  await game.getByRole('heading',{name:'Checks passed'}).waitFor()
  assert.equal(await button(game,'Top down').getAttribute('aria-pressed'),'true')
  await press(game,'Return to projects')
  await game.waitFor({state:'detached'})
  assert.deepEqual(wire.filter(m=>m.type&&!['poll','ack'].includes(m.type)),[])
  assert.ok((await call('selection')).isError)
})

for(const bookmark of [true,false])test('T-025 · scripts-only panel · '+(bookmark?'bookmark':'named view'),async t=>{
  const {page,p,wire,call}=await start(t,true,true)
  await press(p,'Explore Multiverse and oil')
  await p.getByLabel('Application',{exact:true}).selectOption('delivery-review')
  await press(p,'Trace')
  const trace=p.getByRole('dialog',{name:'Trace evidence'})
  await press(trace.locator('.trace-list'),'Agree a credit')
  if(bookmark){
    await press(trace,'Save place')
    const name=trace.getByLabel('Bookmark name')
    await name.fill('Private in this panel')
    await name.press('Enter')
    await ready(trace,'Bookmark saved in this page until you close or reload it.')
    await press(trace,'Close trace')
    await press(p,'Bookmarks')
    await press(p,'Open Private in this panel')
    await trace.getByRole('heading',{name:'Agree a credit',exact:true}).waitFor()
  }else{
    await press(trace,'Project views')
    const views=p.getByRole('dialog',{name:'Project views'})
    await views.getByLabel('View name').fill('Panel perspective')
    await press(views,'Preview view')
    await press(views,'Confirm view')
    await press(views,'Visit')
    await views.getByRole('region',{name:'Visiting Panel perspective'}).waitFor()
    await press(views,'Back')
  }
  assert.equal(await page.locator('iframe').getAttribute('sandbox'),'allow-scripts')
  assert.deepEqual(wire.filter(m=>m.type&&!['poll','ack'].includes(m.type)),[])
  assert.ok((await call('selection')).isError)
})

for(const embedded of [false,true])test('T-025 · Trace file stays separate from a live share · '+(embedded?'MCP App':'browser'),async t=>{
  const host=await start(t,embedded)
  const {page,p,wire,call}=host
  await p.getByLabel('Project file').setInputFiles(resolve('../../examples/self-evolution/challenge-project.json'))
  await p.getByRole('combobox',{name:'Application',exact:true}).selectOption('delivery-review')
  await press(p,'Trace')
  const trace=p.getByRole('dialog',{name:'Trace evidence'})
  const views=p.getByRole('dialog',{name:'Project views'})
  const capture=async label=>{
    if(process.env.MV_VIEW_PROOF)writeFileSync(
      resolve(process.env.MV_VIEW_PROOF,(embedded?'panel':'browser')+'-'+label+'.png'),
      await page.screenshot(),{flag:'wx'})
  }
  await press(trace.locator('.trace-list'),'Agree a credit')
  await press(trace,'Project views')
  await views.getByLabel('View name').fill('Credit at cutoff')
  await press(views,'Preview view')
  await capture('preview')
  await press(views,'Confirm view')
  await capture('list')
  const file=await portableFile(host,'Download view')
  assert.equal(file.view.selection.item,'credit')
  await press(views,'Close views')
  await press(trace,'Back')
  await press(trace.locator('.trace-list'),'Ledger proposal')
  await press(trace,'Share selection')
  await ready(trace,'Selection shared')
  const selected=(await call('selection')).structuredContent
  assert.equal(selected.point.title,'Ledger proposal')
  const receipt=await call('cite',{id:selected.id,index:0})
  assert.ok(!receipt.isError)
  await button(trace,'Follow').waitFor()
  const moves=()=>wire.filter(m=>m.type&&!['ack','poll'].includes(m.type)).map(m=>m.type)
  assert.deepEqual(moves(),['share'])
  await capture('paired')
  await press(trace,'Project views')
  await views.getByLabel('Trace view file').setInputFiles({
    name:'trace-view.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(file))})
  // The shelf and the import preview both offer Visit for the same record.
  await views.getByRole('heading',{name:'Received view',exact:true}).waitFor()
  await press(views,'Visit')
  const visit=views.getByRole('region',{name:'Visiting Credit at cutoff'})
  await visit.getByRole('heading',{name:'Agree a credit',exact:true}).waitFor()
  for(const width of embedded?[408,320,390,600,768,821]:[1250,1024]){
    await page.setViewportSize({width,height:820})
    const bounds=await views.evaluate(el=>{
      const canvas=el.querySelector('.trace-scene')
      return [el.scrollWidth-el.clientWidth,canvas.clientWidth,canvas.clientHeight]
    })
    assert.ok(bounds[0]<=1&&bounds[1]>=240&&bounds[2]>=220,JSON.stringify({width,bounds}))
    await capture('visit-'+width)
  }
  await press(views,'Back')
  await trace.getByRole('heading',{name:'Ledger proposal',exact:true}).waitFor()
  assert.deepEqual((await call('selection')).structuredContent,selected)
  assert.deepEqual(moves(),['share'])
  await press(trace,'Follow')
  await p.getByRole('dialog',{name:'Cited evidence'}).waitFor()
  assert.deepEqual(moves(),['share','follow'])
})

for(const embedded of [false,true])test('T-025 · temporary bookmark stays local · '+(embedded?'MCP App':'browser'),async t=>{
  const host=await start(t,embedded)
  const {p,page,wire,call}=host
  const privateName='Local only · 475'
  const capture=async label=>{
    if(process.env.MV_VIEW_PROOF)writeFileSync(
      resolve(process.env.MV_VIEW_PROOF,(embedded?'panel':'browser')+'-book-'+label+'.png'),
      await page.screenshot(),{flag:'wx'})
  }
  await p.getByLabel('Project file').setInputFiles(resolve('../../examples/self-evolution/challenge-project.json'))
  await p.getByRole('combobox',{name:'Application',exact:true}).selectOption('delivery-review')
  await press(p,'Trace')
  const trace=p.getByRole('dialog',{name:'Trace evidence'})
  const views=p.getByRole('dialog',{name:'Project views'})
  const lib=p.getByRole('dialog',{name:'My bookmarks'})
  await press(trace.locator('.trace-list'),'Agree a credit')
  await press(trace,'Save place')
  const input=trace.getByLabel('Bookmark name')
  await input.fill(privateName)
  const colours=await input.evaluate(el=>[getComputedStyle(el).backgroundColor,getComputedStyle(el).color])
  assert.deepEqual(colours,['rgb(7, 27, 36)','rgb(236, 250, 248)'])
  await press(trace,'Add bookmark')
  await ready(trace,'Bookmark saved in this page until you close or reload it.')
  const visible=await trace.getByText('Bookmark saved in this page until you close or reload it.',{exact:true})
    .evaluate(el=>el.getBoundingClientRect().bottom<=el.closest('.trace-reader').getBoundingClientRect().bottom+1)
  assert.ok(visible,'Bookmark result inside reader')
  await capture('add')
  await press(trace,'Close trace')
  await press(p,'Bookmarks')
  await press(lib,'Use plain background')
  await button(lib,'Reset appearance').waitFor()
  await capture('names')
  await press(lib,'Open '+privateName)
  await trace.getByRole('heading',{name:'Agree a credit',exact:true}).waitFor()
  assert.equal(await trace.locator('.trace-terrain').isVisible(),false)
  await capture('plain')
  await press(trace,'Project views')
  await views.getByLabel('View name').fill('For review')
  await press(views,'Preview view')
  await press(views,'Confirm view')
  const value=await portableFile(host,'Download view')
  assert.equal(value.view.name,'For review')
  assert.doesNotMatch(JSON.stringify(value),/Local only|plain|private-bookmarks|appearance/)
  assert.ok((await call('selection')).isError)
  await press(views,'Close views')
  await press(trace,'Share selection')
  await ready(trace,'Selection shared')
  const selected=(await call('selection')).structuredContent
  assert.equal(selected.point.title,'Agree a credit')
  assert.doesNotMatch(JSON.stringify([wire,selected]),/Local only|plain|private-bookmarks|For review/)
  await press(trace,'Withdraw')
  await trace.getByText(/Share withdrawn/).first().waitFor()
  await press(trace,'Close trace')
  assert.ok((await call('selection')).isError)
  assert.equal(wire.filter(m=>m.type==='share').length,1)
  if(!embedded){
    assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage).filter(k=>
      k.startsWith('multiverse.private-bookmarks/')||k.startsWith('multiverse.trace-appearance/'))),[])
    await page.goto(new URL(page.url()).origin)
    await p.getByLabel('Project file').setInputFiles(resolve('../../examples/self-evolution/challenge-project.json'))
    await press(p,'Bookmarks')
    await button(lib,'Use plain background').waitFor()
    assert.equal(await button(lib,'Open '+privateName).count(),0)
  }
})

for(const embedded of [false,true])test('T-026 · a local prediction stays private in '+(embedded?'a scripts-only MCP App':'the browser'),async t=>{
  const {p,page,wire,call}=await start(t,embedded,embedded)
  await page.setViewportSize({width:360,height:800})
  await press(p,'Play examples')
  const trial=p.getByRole('dialog',{name:'Play examples'})
  await trial.getByRole('combobox',{name:'Scenario',exact:true}).selectOption('shipment')
  await trial.locator('.sy-caption').nth(2).press('Enter')
  assert.equal(await button(trial,'Review').getAttribute('aria-pressed'),'true')
  for(const name of ['Step','Step','Top down','At transfer'])await press(trial,name)
  const output=trial.getByRole('group',{name:'Test a prediction'}).getByRole('status')
  assert.match(await output.innerText(),/No visible transfer/)
  assert.doesNotMatch(await trial.innerText(),/17:55|18:07|18:15/)
  await press(trial,'Step')
  await press(trial,'Isometric')
  assert.match(await output.innerText(),/First mismatch at 17:55.*18:07/s)
  await press(trial,'Previous step')
  assert.doesNotMatch(await trial.innerText(),/17:55|18:07|18:15/)
  await press(trial,'Return to projects')
  await trial.waitFor({state:'detached'})
  if(embedded)assert.equal(await page.locator('iframe').getAttribute('sandbox'),'allow-scripts')
  assert.deepEqual(wire.filter(m=>m.type&&!['poll','ack'].includes(m.type)),[])
  assert.doesNotMatch(JSON.stringify(wire),/17:55|18:07|18:15|immediate|visibility\/1/)
  assert.ok((await call('selection')).isError)
})

for(const embedded of [false,true])test('T-027 · compare stacks privately in '+(embedded?'MCP App':'browser'),async t=>{
  const {p,call,wire}=await start(t,embedded)
  await press(p,'Play examples')
  const room=p.getByRole('dialog',{name:'Play examples'})
  await room.getByLabel('Scenario',{exact:true}).selectOption('stacks')
  await press(room,'Top down')
  await press(room,'Lose one worker')
  await press(room,'Step')
  await room.getByLabel('Event position').press('End')
  await press(room,'Inspect layers')
  const drill=p.getByRole('dialog',{name:'Layered composition'})
  await press(drill,'World model')
  assert.match(await drill.innerText(),/334 × 3 ms/)
  await press(drill,'Back to simulation')
  await drill.waitFor({state:'detached'})
  assert.equal(await button(room,'Top down').getAttribute('aria-pressed'),'true')
  assert.equal(await room.getByLabel('Event position').inputValue(),'5')
  assert.match(await room.innerText(),/102 ms/)
  assert.equal(await room.locator('[type=file]').count(),0)
  await press(room,'Return to projects')
  assert.equal(wire.filter(m=>m.type==='share'||m.type==='follow').length,0)
  assert.ok((await call('selection')).isError)
})

test('T-027 · supplied infrastructure stays inside a scripts-only MCP panel',async t=>{
  const {p,wire,call}=await start(t,true,true)
  await press(p,'Play examples')
  const trial=p.getByRole('dialog',{name:'Play examples'})
  await trial.getByLabel('Scenario',{exact:true}).selectOption('stacks')
  await press(trial,'Model EC2')
  const editor=p.getByRole('dialog',{name:'EC2 model'})
  for(const [key,value] of Object.entries({instanceType:'test.medium',instances:1,region:'private-placement',
    software:'Private estimate',source:'private-assumption',date:'2026-12-24',revision:'x',
    slots:4,perTrade:3,overhead:200,shared:4,perWorker:2,credits:2}))
    await editor.locator('input[name='+key+']').fill(String(value))
  await press(editor,'Apply model')
  await editor.waitFor({state:'detached'})
  await press(trial,'Favour cost')
  for(let i=0;i<5;i++)await press(trial,'Step')
  await ready(trial,'EC2.x preferred')
  await press(trial,'Return to projects')
  assert.doesNotMatch(JSON.stringify(wire),/private-placement|private-assumption/)
  assert.ok((await call('selection')).isError)
})
