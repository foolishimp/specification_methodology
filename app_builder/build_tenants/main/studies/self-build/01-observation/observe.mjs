// Run from the private tenant created by run.mjs. No app imports or DOM activation.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync, writeFileSync} from 'node:fs'
import {chromium} from 'playwright'

const html = readFileSync('dist/index.html')
const digest = bytes => createHash('sha256').update(bytes).digest('hex')
const build = html.toString().match(/name="multiverse-build" content="([^"]+)"/)[1]
const url = 'http://127.0.0.1:4184/'
const name = 'T039'
const now = () => new Date().toISOString()
const save = (file, data) => writeFileSync('../../results/'+file, JSON.stringify(data,null,2)+'\n')
const replay=process.argv[2]==='--replay'
const report = {started:now(),build,htmlSHA256:digest(html),url,runs:[]}
const titles=['Choose a task','Work selection','Owner decision','Work intake','Authority to start',
  'Work intake','Authority to start','STDO Method','Project overview']
const button = (p,label) => p.getByRole('button',{name:label,exact:typeof label==='string'})
const settle = p => p.evaluate(() => new Promise(done =>
  requestAnimationFrame(() => requestAnimationFrame(() => done()))))

// Read the last props committed to the Projects root. List has no visible map.
// Keep the DOM measurements separate so a correct model cannot mask a lost focus.
function instruments(){
  window.host = () => {
    const root = document.querySelector('.pv')
    const props = Object.keys(root).find(k=>k.startsWith('__reactProps$'))
    return root[props].children.find(child=>child?.props?.s)?.props.s
  }
  window.writes = []
  for (const method of ['setItem','removeItem','clear']){
    const original = Storage.prototype[method]
    Storage.prototype[method] = function(...args){
      window.writes.push({store:this===localStorage?'local':'session',method,key:args[0]})
      return original.apply(this,args)
    }
  }
  window.focusEvents = []
  document.addEventListener('focusin',e=>{
    if(e.target.closest('.pv')){
      const cmds = window.host()?.commands ?? []
      window.focusEvents.push({place:e.target.dataset.place??null,
        commands:cmds.map(c=>c.kind==='focus'?c:{kind:c.kind})})
    }
  },true)
}

async function snapshot(p){
  await settle(p)
  return p.evaluate(()=>{
    const get = selector => document.querySelector(selector)
    const active = document.activeElement
    const s = window.host()
    const rect = active.getBoundingClientRect()
    const list = get('.pv-list')
    return {
      heading:get('.pv-inspector [data-place="location"]').innerText,
      current:get('.pv-list [aria-current]')?.dataset.place??null,
      layer:get('.pv-layer [aria-pressed="true"]').getAttribute('aria-label'),
      query:get('[data-place="search"]').value,
      trail:Number(get('[aria-label="Show trail"]').innerText.split('·')[1]),
      disabled:get('.pv-route [aria-label="Back"]').disabled,
      focus:active.dataset.place, text:active.innerText,
      focusBox:{top:rect.top,bottom:rect.bottom,left:rect.left,right:rect.right},
      centerVisible:active.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)),
      scroll:{window:scrollY,inspector:get('.pv-inspector').scrollTop,
        list:get('#project-list')?.scrollTop??null,results:list.id?null:list.scrollTop},
      project:s.project,
      focusEvent:window.focusEvents.at(-1)
    }
  })
}

async function seek(p,locator,key='Tab'){
  await locator.waitFor({state:'visible'})
  const stops = []
  while(!await locator.evaluate(el=>document.activeElement===el)){
    assert.ok(stops.length<80, 'Unreachable '+locator+' '+JSON.stringify(stops))
    await p.keyboard.press(key)
    stops.push(await p.evaluate(()=>{
      const el=document.activeElement
      return el.dataset.place || el.getAttribute('aria-label') ||
        (el===document.body?'BODY':el.id||el.innerText.trim().slice(0,60)||el.tagName)
    }))
  }
  return stops
}
async function activate(p,locator){
  await seek(p,locator)
  await p.keyboard.press('Enter')
  await settle(p)
}
const open = p => activate(p,button(p,/^Open T039 · /))

async function session(width,storageState,exercise){
  const browser = await chromium.launch({headless:true,args:['--single-process','--no-zygote'],
    executablePath:process.env.CHROMIUM_PATH})
  try {
    const context = await browser.newContext({offline:true,serviceWorkers:'block',storageState,
      colorScheme:'light',reducedMotion:'reduce',viewport:{width,height:826}})
    const run = {started:now(),width,chromium:browser.version(),requests:[],errors:[],mutations:[]}
    report.runs.push(run)
    context.setDefaultTimeout(4000)
    context.on('weberror',e=>run.errors.push(String(e.error())))
    context.on('request',r=>run.requests.push(r.method()+' '+r.url()))
    await context.route('**/*',r=>r.request().url()===url && r.request().method()==='GET'
      ?r.fulfill({body:html,contentType:'text/html;charset=UTF-8'}):r.abort())
    await context.addInitScript(instruments)
    const p = await context.newPage()
    const cdp = await context.newCDPSession(p)
    await cdp.send('DOMStorage.enable')
    for (const event of ['ItemAdded','ItemRemoved','ItemUpdated','ItemsCleared']){
      cdp.on('DOMStorage.domStorage'+event,e=>run.mutations.push({event,key:e.key}))
    }
    p.on('websocket',socket=>run.errors.push('WebSocket '+socket.url()))
    p.on('download',()=>run.errors.push('download'))
    const response = await p.goto(url)
    assert.equal(digest(await response.body()),report.htmlSHA256)
    await p.evaluate(()=>document.fonts.ready)
    assert.deepEqual(await context.storageState(),storageState??{cookies:[],origins:[]})
    await activate(p,p.getByRole('link',{name:'Projects',exact:true}))
    const result = await exercise(p,run)
    await settle(p)
    run.writes = await p.evaluate(()=>window.writes)
    run.finished = now()
    assert.deepEqual(run.errors,[])
    assert.deepEqual(run.requests,['GET '+url])
    if(storageState){
      assert.deepEqual(run.writes,[])
      assert.deepEqual(run.mutations,[])
      assert.deepEqual(await context.storageState(),storageState)
    } else {
      assert.equal(run.writes.length,3)
      assert.equal(run.mutations.length,3)
    }
    return result
  } finally {await browser.close()}
}

async function prepare(p,run){
  run.phase='prepare'
  await seek(p,p.locator('#project-name'))
  await p.keyboard.type(name)
  await activate(p,button(p,'Create project'))
  await activate(p,button(p,'Save'))
  await activate(p,button(p,'Projects'))
  await open(p)
  await activate(p,button(p,'Select all'))
  await activate(p,button(p,'Add 2 models'))
  await p.keyboard.press('Control+s')
  await activate(p,button(p,'List'))
  const list=p.locator('#project-list'), inspector=p.locator('.pv-inspector')
  await activate(p,button(list,/STDO Method/))
  await activate(p,button(list,/Authority to start/))
  await activate(p,button(inspector,/applies to/i))
  await activate(p,button(inspector,'Keep'))
  await p.keyboard.press('Control+k')
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.place),'search')
  await p.keyboard.type('Authority to start')
  await p.keyboard.press('Enter')
  await settle(p)
  for(const label of ['applies to','asks for','informs','uses','tested by']){
    await seek(p,button(inspector,new RegExp(label,'i')))
    if(label==='tested by'){
      run.prior=await snapshot(p)
      await p.screenshot({path:'../../results/'+run.width+'-prior.png'})
    }
    await p.keyboard.press('Enter')
    await settle(p)
  }
  await activate(p,p.locator('[data-place="jump-evidence"]'))
  await p.keyboard.press('Control+s')
  run.saved=await snapshot(p)
  const state=await p.context().storageState()
  const project=JSON.parse(state.origins[0].localStorage[0].value)
  assert.equal(state.origins.length,1)
  assert.equal(state.origins[0].localStorage.length,1)
  assert.equal(project.trail.length,9)
  assert.equal(project.kept[0].item,'intake')
  assert.equal(project.view.selection.item,'probe')
  assert.equal(project.view.focus,'evidence')
  assert.equal(run.prior.heading,'Choose a task')
  assert.equal(run.saved.heading,'Recorded checks')
  assert.deepEqual({...run.prior.project.view,focus:run.prior.focus},project.trail.at(-1))
  assert.deepEqual(run.saved.project,project)
  return state
}

async function retrace(p,run,key,project){
  run.phase=key
  await open(p)
  const before=await snapshot(p)
  assert.deepEqual(before.project,project)
  assert.equal(before.trail,9)
  assert.equal(before.current,'row-["stdo-builder","2","probe"]')
  assert.equal(before.heading,'Recorded checks')
  assert.equal(before.layer,'List')
  assert.equal(before.scroll.list,project.view.scrollY)
  assert.equal(before.centerVisible,true)
  assert.equal(before.focus,'evidence')
  run.reopened=before
  run.visits=[]
  const back=button(p.locator('.pv-route'),'Back')
  if(key==='Tab') await p.screenshot({path:'../../results/'+run.width+'-reopened.png'})
  for(let i=8;i>=0;i--){
    const stops=await seek(p,back,key)
    assert.equal(stops.at(-1),'Back')
    const atButton=await p.evaluate(()=>({
      trail:window.host().project.trail.length,
      selection:window.host().project.view.selection,
      place:document.activeElement.getAttribute('aria-label')
    }))
    assert.equal(atButton.trail,i+1)
    assert.equal(atButton.place,'Back')
    assert.deepEqual(atButton.selection,(i===8?project.view:project.trail[i+1]).selection)
    await p.keyboard.press('Enter')
    const after=await snapshot(p)
    const expected=project.trail[i]
    const {project:actual,...dom}=after
    run.visits.push({count:stops.length,stops,atButton,activation:'Enter',...dom,view:actual.view})
    if(i===8) console.log(now(),run.width,key,stops.length,after.heading,after.trail,after.scroll)
    if(i===8 && key==='Tab') await p.screenshot({path:'../../results/'+run.width+'-back.png'})
    assert.deepEqual(actual,{...project,trail:project.trail.slice(0,i),view:expected})
    assert.equal(after.heading,titles[8-i])
    if(expected.selection && !expected.query){
      const {model,revision,item}=expected.selection
      assert.equal(after.current,'row-'+JSON.stringify([model,revision,item]))
    }
    assert.deepEqual(after.focusEvent.commands,[{kind:'focus',place:expected.focus,scrollY:expected.scrollY}])
    assert.equal(after.trail,i)
    assert.equal(after.disabled,i===0)
    assert.equal(after.focus,expected.focus)
    assert.equal(after.layer.toLowerCase(),expected.layer)
    assert.equal(after.query,expected.query)
    if(after.scroll.list!==null) assert.equal(after.scroll.list,expected.scrollY)
  }
}

for(const width of [1344,390]){
  const state=replay ? JSON.parse(readFileSync('../../'+width+'-storage.json')) :
    await session(width,undefined,prepare)
  save(width+'-storage.json',state)
  const project=JSON.parse(state.origins[0].localStorage[0].value)
  for(const key of ['Tab','Shift+Tab']){
    await session(width,state,(p,run)=>retrace(p,run,key,project))
    const run=report.runs.at(-1)
    run.counts=run.visits.map(v=>v.count)
    run.total=run.counts.reduce((a,b)=>a+b)
    console.log(width,key,run.counts.join(','),run.total)
  }
}
report.finished=now()
save('observations.json',report)
