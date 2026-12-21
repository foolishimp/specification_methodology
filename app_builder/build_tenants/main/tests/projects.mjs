import {after,before,test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'

const entry=new URL('../dist/index.html',import.meta.url).href
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>{await browser?.close()})

async function session(t,{width=1320,colorScheme='light',hash='#projects',profile}={}){
  const options={offline:true,serviceWorkers:'block',reducedMotion:'reduce',
    colorScheme,viewport:{width,height:860},hasTouch:width<500}
  const context=profile?await chromium.launchPersistentContext(profile,{...options,executablePath:process.env.CHROMIUM_PATH})
    :await browser.newContext(options)
  const errors=[]
  context.on('weberror',e=>errors.push(e.error().message))
  context.on('request',r=>{if(r.method()!=='GET'||r.url().split('#')[0]!==entry)errors.push(r.url())})
  await context.addInitScript(()=>{
    window.writes=[]
    const set=Storage.prototype.setItem
    Storage.prototype.setItem=function(key,value){
      window.writes.push(key)
      return set.call(this,key,value)
    }
  })
  context.setDefaultTimeout(4500)
  t.after(async()=>{await context.close();assert.deepEqual(errors,[])})
  const page=await context.newPage()
  await page.goto(entry+hash)
  return page
}
const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const enter=(p,name)=>button(p,name).press('Enter')
const inspector=p=>p.getByRole('region',{name:'Inspector'})
const where=p=>p.evaluate(()=>document.activeElement.dataset.place)
const writes=p=>p.evaluate(()=>window.writes)
const saved=p=>p.evaluate(()=>Object.values(localStorage).map(JSON.parse).find(x=>x.format==='multiverse.project/1'))
async function create(p,name='Review'){
  await p.getByLabel('Project name',{exact:true}).fill(name)
  await enter(p,'Create project')
  await p.getByRole('heading',{name,exact:true}).waitFor()
}
async function allModels(p){
  await enter(p,'Select all')
  await enter(p,/^Add \d+ models/)
}
async function search(p,query){
  await p.keyboard.press('Control+k')
  const field=p.getByRole('searchbox',{name:'Search project'})
  assert.equal(await field.evaluate(el=>el===document.activeElement),true)
  await field.fill(query)
}
async function file(p,data){
  const picker=p.waitForEvent('filechooser')
  await enter(p,'Import JSON')
  await (await picker).setFiles({name:'local.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
}
async function download(p,name){
  const started=p.waitForEvent('download')
  await enter(p,name)
  const d=await started
  return JSON.parse(await readFile(await d.path(),'utf8'))
}
async function fit(p){
  assert.ok(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open]')]
    .every(el=>el.scrollWidth<=el.clientWidth+1)),'Page overflow at '+p.viewportSize().width)
}
async function accessible(t,p,view){
  await p.evaluate(()=>document.fonts.ready)
  await fit(p)
  const {violations,passes,incomplete}=await new AxeBuilder({page:p})
    .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
  t.diagnostic([view,'passes',passes.length,'inconclusive',incomplete.length].join(' '))
  assert.deepEqual(violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])]),[])
}

test('World Builder opens the same Projects shelf, guards unsaved work and restores the launcher',async t=>{
  const p=await session(t,{hash:''})
  const link=p.getByRole('link',{name:'Projects'})
  await link.press('Enter')
  await p.waitForURL(entry+'#projects')
  await p.getByRole('heading',{name:'Projects'}).waitFor()
  assert.match(await p.title(),/Projects/)
  await create(p)
  assert.match(await p.innerText('body'),/Unsaved/)
  await enter(p,'Projects')
  await p.getByRole('dialog').waitFor()
  await p.keyboard.press('Escape')
  assert.ok(await button(p,'Save').isVisible())
  await enter(p,'Save')
  const project=await saved(p)
  assert.deepEqual(project.members,[])
  await enter(p,'Projects')
  await enter(p,/Open Review/)
  assert.ok(await p.getByRole('heading',{name:'Review'}).isVisible())
  await enter(p,'Projects')
  await enter(p,'World Builder')
  await link.waitFor()
  assert.ok(await link.evaluate(el=>el===document.activeElement))
  assert.equal((await writes(p)).length,1)
})

test('Keyboard journey follows the example to evidence and reopens the actual trail, kept item and focus',async t=>{
  const profile=await mkdtemp(join(tmpdir(),'multiverse-projects-'))
  let p=await session(t,{profile})
  await create(p)
  await allModels(p)
  await enter(p,'List')
  const list=p.getByRole('region',{name:'Project list'})
  await enter(list,/STDO Method/)
  await enter(list,/Authority to start/)
  assert.match(await inspector(p).innerText(),/Authority to start/)
  await enter(inspector(p),/applies to/i)
  await enter(p,'Keep')
  await search(p,'unmatched phrase')
  assert.match(await p.innerText('body'),/No matches/)
  await p.keyboard.press('Escape')
  await search(p,'Authority to start')
  await p.keyboard.press('Enter')
  assert.match(await inspector(p).innerText(),/Authority to start/)
  const prior=[]
  for(const [label,destination] of [
    ['applies to','Work intake'],['asks for','Owner decision'],['informs','Work selection'],
    ['uses','Choose a task'],['tested by','Recorded checks']
  ]){
    const link=button(inspector(p),new RegExp(label,'i'))
    await link.focus()
    prior.push(await where(p))
    await p.keyboard.press('Enter')
    assert.ok((await inspector(p).innerText()).includes(destination))
  }
  assert.match(await inspector(p).innerText(),/STDO Builder/)
  assert.match(await inspector(p).innerText(),/Evidence/)
  await button(p,'Keep').focus()
  const focus=await where(p)
  assert.ok(focus)
  assert.deepEqual(await writes(p),[])
  await enter(p,'Save')
  const project=await saved(p)
  assert.equal(project.view.focus,focus)
  assert.equal(project.view.layer,'list')
  assert.equal(project.view.selection.item,'probe')
  assert.equal(project.kept[0].item,'intake')
  assert.deepEqual(project.trail.slice(-prior.length).map(v=>v.focus),prior)
  await p.context().close()
  p=await session(t,{profile})
  t.after(()=>rm(profile,{recursive:true,force:true}))
  await enter(p,/Open Review/)
  assert.equal(await where(p),focus)
  assert.equal(await button(p,'List').getAttribute('aria-pressed'),'true')
  assert.match(await inspector(p).innerText(),/Recorded checks/)
  assert.ok(await button(p,/Remove Work intake/).isVisible())
  for(const id of prior.reverse()){
    await enter(p,'Back')
    assert.equal(await where(p),id)
    assert.ok(await p.evaluate(()=>document.activeElement.matches(':focus-visible')))
  }
  await enter(p,'Back')
  assert.equal(await p.getByRole('searchbox').inputValue(),'Authority to start')
  await p.keyboard.press('Escape')
  await enter(p,/Remove Work intake/)
  assert.equal(await button(p,/Remove Work intake/).count(),0)
  assert.deepEqual(await writes(p),[])
  assert.deepEqual(await saved(p),project)
})

const source={format:'multiverse.model/1',id:'inventory',revision:'v1',title:'Archive',summary:'Explain a loan.',
  owner:'Collection',items:[{id:'request',title:'Request',kind:'Decision',summary:'Check the document.',
    basis:'interpreted',evidence:[{title:'Register',source:'Box 2',detail:'A loan is proposed.'}]}],
  links:[{from:'request',to:{model:'records',revision:'original',item:'b'},kind:'input',label:'needs proof'}]}
const records={format:'multiverse.model/1',id:'records',revision:'original',title:'Register',summary:'Explain a decision.',
  owner:'Archivist',items:['a','b'].map(id=>({id,title:'Letter',kind:'Document',summary:'Letter '+id,basis:'observed',
    evidence:[{title:'Original',source:'Box '+id,detail:'Filed.'}]})),links:[]}
test('Portable JSON preserves source identities and open location, with recovery by exact revision only',async t=>{
  const p=await session(t)
  await file(p,[source,records])
  await create(p,'Archive review')
  for(const name of ['Archive','Register'])await p.getByRole('checkbox',{name:new RegExp(name)}).check()
  await enter(p,'Add 2 models')
  await search(p,'Letter')
  const results=p.getByRole('region',{name:'Search results'})
  assert.equal(await results.getByRole('button',{name:/Letter/}).count(),2)
  assert.match(await results.innerText(),/Letter a/)
  assert.match(await results.innerText(),/Letter b/)
  await search(p,'Request')
  await p.keyboard.press('Enter')
  await enter(p,'Zoom in')
  await p.getByRole('region',{name:'Project map'}).press('ArrowRight')
  const link=button(inspector(p),/needs proof/i)
  await link.focus()
  const origin=await where(p)
  await p.keyboard.press('Enter')
  assert.match(await inspector(p).innerText(),/Box b/)
  await enter(p,'Save')
  await enter(p,'Files')
  const project=await download(p,'Export project')
  const models=await download(p,'Export models')
  assert.deepEqual(project,await saved(p))
  assert.deepEqual(models,[source,records])
  const previous=project.trail.at(-1)
  assert.equal(previous.focus,origin)
  assert.notEqual(previous.x,0)
  assert.ok(previous.zoom>1)
  const q=await session(t)
  await file(q,project)
  await button(q,/Open Archive review/).waitFor()
  await file(q,[source,{...records,revision:'newer'}])
  await q.getByText('Register',{exact:true}).first().waitFor()
  await enter(q,/Open Archive review/)
  assert.match(await q.innerText('body'),/records/)
  assert.match(await q.innerText('body'),/original/)
  assert.doesNotMatch(await q.innerText('body'),/Box b/)
  await enter(q,'Back')
  assert.match(await inspector(q).innerText(),/Box 2/)
  assert.match(await inspector(q).innerText(),/original/)
  assert.equal(await button(inspector(q),/needs proof/i).filter({hasNotText:/unavailable/i}).count(),0)
  await file(q,records)
  await button(inspector(q),/needs proof/i).waitFor()
  await enter(inspector(q),/needs proof/i)
  assert.match(await inspector(q).innerText(),/Box b/)
  await enter(q,'Back')
  assert.equal(await where(q),origin)
  await enter(q,'Save')
  assert.deepEqual((await saved(q)).view,previous)
})

test('Refused imports and conflicting saves leave the confirmed project and the open copy distinct',async t=>{
  const p=await session(t)
  await file(p,{format:'unknown/2'})
  await p.getByRole('alert').waitFor()
  assert.equal(await saved(p),undefined)
  await create(p)
  await enter(p,'Save')
  const q=await p.context().newPage()
  await q.goto(entry+'#projects')
  await enter(q,/Open Review/)
  await allModels(q)
  await allModels(p)
  await enter(p,'List')
  await enter(p,'Save')
  const confirmed=await saved(p)
  await enter(q,'Save')
  await q.getByRole('alert').first().waitFor()
  assert.match(await q.innerText('body'),/Unsaved/)
  assert.equal(await button(q,'Map').getAttribute('aria-pressed'),'true')
  assert.deepEqual(await saved(q),confirmed)
})

for(const [width,colorScheme] of [[1280,'light'],[390,'dark'],[320,'light']]){
  test('Projects shelf, map and list fit at '+width+'px in '+colorScheme,async t=>{
    const p=await session(t,{width,colorScheme})
    await accessible(t,p,'shelf')
    await create(p)
    await fit(p)
    await allModels(p)
    const map=p.getByRole('region',{name:'Project map'})
    await button(map,/STDO Method/)[width<500?'tap':'click']()
    await button(map,/Authority to start/)[width<500?'tap':'click']()
    await enter(p,'Keep')
    await accessible(t,p,'map')
    await enter(p,'List')
    await accessible(t,p,'list')
    await enter(p,'Files')
    await fit(p)
    await p.keyboard.press('Escape')
  })
}

test('An empty source stays browsable and the map distinguishes two items with the same name',async t=>{
  const p=await session(t)
  await file(p,[{...source,items:[],links:[]},records])
  await create(p)
  for(const name of ['Archive','Register'])await p.getByRole('checkbox',{name:new RegExp(name)}).check()
  await enter(p,'Add 2 models')
  const map=p.getByRole('region',{name:'Project map'})
  await enter(map,/Archive/)
  assert.match(await map.innerText(),/no items/)
  await enter(map,'Project overview')
  await enter(map,/Register/)
  assert.match(await map.innerText(),/a · Rev original/)
  assert.match(await map.innerText(),/b · Rev original/)
  await p.keyboard.press('Control+k')
  await p.keyboard.type('Letter')
  await p.keyboard.press('Enter')
  assert.equal(await p.evaluate(()=>document.activeElement.closest('section')?.getAttribute('aria-label')),'Search results')
  await p.keyboard.press('Tab')
  await p.keyboard.press('Enter')
  assert.match(await inspector(p).innerText(),/Box b/)
})

test('A removed required mapping withholds a derived summary in both views and keeps independent claims',async t=>{
  const p=await session(t)
  const claim={...source.items[0],basis:'derived',summary:'Unsupported text',requires:['signatory']}
  const other={...source.items[0],id:'other',title:'Independent'}
  await file(p,{...source,items:[claim,other],links:[]})
  await create(p)
  await p.getByRole('checkbox',{name:/Archive/}).check()
  await enter(p,'Add 1 model')
  await enter(p.getByRole('region',{name:'Project map'}),/Archive/)
  await enter(p,'List')
  assert.doesNotMatch(await p.innerText('body'),/Unsupported text/)
  await enter(p.getByRole('region',{name:'Project list'}),/Request/)
  assert.match(await inspector(p).innerText(),/signatory/)
  assert.doesNotMatch(await inspector(p).innerText(),/Unsupported text/)
  await search(p,'Unsupported text')
  assert.match(await p.innerText('body'),/No matches/)
  await search(p,'Independent')
  await p.keyboard.press('Enter')
  assert.match(await inspector(p).innerText(),/Check the document/)
})

test('Portable restart through reordered data restores focus to the actual connection',async t=>{
  const p=await session(t)
  const model={...source,links:[...source.links,{...source.links[0],label:'see also',kind:'relation'}]}
  await file(p,[model,records])
  await create(p)
  for(const name of ['Archive','Register'])await p.getByRole('checkbox',{name:new RegExp(name)}).check()
  await enter(p,'Add 2 models')
  await search(p,'Request')
  await p.keyboard.press('Enter')
  const link=button(inspector(p),/needs proof/i)
  await link.focus()
  const selected=await where(p)
  await p.keyboard.press('Enter')
  await enter(p,'Save')
  const q=await session(t)
  await file(q,{...model,links:[...model.links].reverse()})
  await q.getByText('Archive',{exact:true}).waitFor()
  await file(q,{...records,items:[...records.items].reverse()})
  await q.getByText('Register',{exact:true}).waitFor()
  await file(q,await saved(p))
  await enter(q,/Open Review/)
  assert.match(await inspector(q).innerText(),/Box b/)
  await enter(q,'Back')
  assert.equal(await where(q),selected)
  assert.ok(await button(inspector(q),/needs proof/i).evaluate(el=>el===document.activeElement))
})

test('Hash navigation respects the unsaved project and leaves the editor reachable',async t=>{
  const p=await session(t,{hash:''})
  await p.getByRole('link',{name:'Projects'}).click()
  await create(p)
  p.once('dialog',dialog=>dialog.dismiss())
  await p.evaluate(()=>history.back())
  await p.waitForURL(entry+'#projects')
  await enter(p,'Save')
  await p.evaluate(()=>location.hash='#world')
  await p.locator('#world-save').waitFor()
  assert.equal((await saved(p)).name,'Review')
})
