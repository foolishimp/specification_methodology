import {after,before,test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'

const entry=new URL('../dist/index.html',import.meta.url).href
const file=async name=>JSON.parse(await readFile(new URL('../../../examples/'+name+'.json',import.meta.url),'utf8'))
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>await browser?.close())
async function session(t,width=1280,colorScheme='light'){
  const context=await browser.newContext({offline:true,serviceWorkers:'block',reducedMotion:'reduce',viewport:{width,height:820},colorScheme})
  const page=await context.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(r.url().split('#')[0]!==entry)errors.push(r.url())})
  page.setDefaultTimeout(5000)
  t.after(async()=>{await context.close();assert.deepEqual(errors,[])})
  await page.goto(entry+'#projects')
  return page
}
const button=(page,name)=>page.getByRole('button',{name,exact:typeof name==='string'})
const enter=(page,name)=>button(page,name).press('Enter')
const records=page=>page.evaluate(()=>Object.values(localStorage).map(JSON.parse))
const focus=page=>page.evaluate(()=>document.activeElement.dataset.place)
async function download(page,name){
  const result=page.waitForEvent('download')
  await enter(page,name)
  return JSON.parse(await readFile(await (await result).path(),'utf8'))
}
const starters=[
  ['The build chain','Can replay change a saved project?'],
  ['Oil and power','Application structure'],
  ['STDO investigation','Authority to start'],['Project recovery','Missing evidence'],
  ['Multiverse roadmap','Try direct Back'],['Parallel work','B · Canvas & skins'],
  ['Canvas controls','Can I compare a run without changing it?']
]
for(const [width,theme] of [[1280,'light'],[320,'dark']]){
  test('The paired cases and earlier keyboard starters open without writing · '+width,async t=>{
    const page=await session(t,width,theme)
    const launch=button(page,'Start Parallel work')
    await launch.waitFor()
    assert.ok((await launch.boundingBox()).y<page.viewportSize().height)
    const blank=await button(page,'Create project').boundingBox()
    assert.ok(blank.y+blank.height<=page.viewportSize().height)
    const cards=page.getByRole('region',{name:'Start with an example'}).getByRole('button')
    const entries=await file('starters')
    assert.doesNotMatch(await cards.nth(1).textContent(),/Shipment 42|1,000 bbl|D42|\$15,897/)
    const hero=await cards.first().boundingBox()
    for(const [i,{key,folder,question,provenance}] of entries.entries()){
      const card=cards.nth(i)
      assert.ok(!(await card.getAttribute('class')).split(' ').includes('pv-starter-'+key))
      const description=await card.evaluate(el=>document.getElementById(el.getAttribute('aria-describedby')).textContent)
      assert.ok(description.includes(question))
      if(!folder)continue
      const project=await file(folder+'/project')
      assert.equal(await card.getAttribute('aria-label'),'Start '+project.name)
      const steps=project.trail.length+1
      assert.equal(await card.locator('svg[aria-hidden] circle').count(),steps)
      if(i<2){
        const box=await card.boundingBox()
        assert.equal(box.y,hero.y)
        assert.ok(Math.abs(box.width-hero.width)<=1)
        assert.ok((await card.innerText()).includes(provenance))
        assert.ok(description.includes(project.members.length+' models · '+steps+' steps'))
      }
    }
    assert.match(await cards.first().textContent(),/STDO Method[\s\S]*STDO Builder[\s\S]*Multiverse/)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
    assert.deepEqual(result.violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])]),[])
    for(const [name,selection] of starters){
      await enter(page,'Start '+name)
      const home=await button(page,'Projects').boundingBox()
      assert.ok(home.x+home.width<=(await button(page,'Save').boundingBox()).x)
      assert.equal(await focus(page),'location')
      assert.ok((await page.getByRole('region',{name:'Inspector'}).innerText()).includes(selection))
      assert.equal(await button(page,'Scenario').count(),Number(name==='Oil and power'))
      assert.ok(await page.getByText('Unsaved changes',{exact:true}).isVisible())
      await enter(page,'Projects')
      await enter(page,'Discard changes')
    }
    assert.deepEqual(await records(page),[])
    await enter(page,'Start Project recovery')
    await enter(page,'Back')
    assert.match(await page.getByRole('region',{name:'Inspector'}).innerText(),/Open the project/)
    const origin=await focus(page)
    await enter(page,'Save')
    const [first]=await records(page)
    assert.equal(first.view.focus,origin)
    await page.reload()
    await enter(page,'Open Project recovery · '+first.id)
    assert.equal(await focus(page),origin)
    await enter(page,'Files')
    assert.deepEqual(await download(page,'Export private copy'),first)
    assert.deepEqual(await download(page,'Export models'),await file('project-recovery/models'))
    await enter(page,'Close')
    await enter(page,'Projects')
    await enter(page,'Start Project recovery')
    await enter(page,'Save')
    const copies=await records(page)
    assert.equal(copies.length,2)
    assert.deepEqual(copies.find(p=>p.id===first.id),first)
    assert.equal(copies.find(p=>p.id!==first.id).view.selection.item,'gap')
  })
}
test('Starter refuses a conflicting imported revision and leaves the local library untouched',async t=>{
  const page=await session(t)
  const [model]=await file('project-recovery/models')
  const other={...model,owner:'Conflicting owner'}
  const picker=page.waitForEvent('filechooser')
  await enter(page,'Import JSON')
  await (await picker).setFiles({name:'source.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(other))})
  await page.getByText(other.owner+' · '+model.id,{exact:true}).waitFor()
  await enter(page,'Start Project recovery')
  assert.match(await page.getByRole('alert').innerText(),/conflict/i)
  assert.deepEqual(await records(page),[other])
  await enter(page,'Start Multiverse roadmap')
  assert.ok(await button(page,'Save').isVisible())
})

for(const [width,theme] of [[1280,'light'],[320,'dark']]){
  test('A supplied record cannot enter construction search, export, saved pins or history at '+width+'px',async t=>{
    const p=await session(t,width,theme)
    const design=await file('oil-app/project'), record=await file('oil-power/project')
    await enter(p,'Start '+design.name)
    const trigger=button(p,'Scenario')
    assert.ok(await trigger.evaluate(el=>el.getBoundingClientRect().right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth))
    await enter(p,'Play')
    const play=p.getByRole('dialog',{name:'Play and replay'})
    assert.equal(await button(play,'Try inputs').count(),0)
    assert.ok(!(await play.innerText()).includes(record.name))
    await enter(play,'Close')
    await enter(p,'List')
    const search=p.getByRole('searchbox',{name:'Search project'})
    await search.fill(record.name)
    await p.getByText('No matches',{exact:true}).waitFor()
    await trigger.press('Enter')
    const modal=p.getByRole('dialog',{name:'Simulation record · '+record.name,exact:true})
    await modal.waitFor()
    assert.match(await modal.innerText(),/supplied/i)
    assert.ok(await button(modal,'Try inputs').isVisible())
    await modal.getByRole('slider',{name:'Seek step'}).press('End')
    assert.ok(await modal.getByRole('heading',{name:'Proposed ledger batch'}).isVisible())
    assert.ok(await modal.evaluate(el=>el.scrollWidth<=el.clientWidth))
    await p.keyboard.press('Control+s')
    await p.keyboard.press('Escape')
    assert.ok(await trigger.evaluate(el=>el===document.activeElement))
    assert.equal(await search.inputValue(),record.name)
    assert.deepEqual(await records(p),[])
    await enter(p,'Clear search')
    await enter(p,'Save')
    const [saved]=await records(p)
    assert.deepEqual(saved.members,design.members)
    assert.deepEqual(saved.trail,design.trail)
    assert.deepEqual(saved.view.selection,design.view.selection)
    assert.equal(saved.view.layer,'list')
    await p.reload()
    await enter(p,'Open '+saved.name+' · '+saved.id)
    await enter(p,'Scenario')
    await modal.waitFor()
    assert.equal(await modal.getByRole('slider',{name:'Seek step'}).inputValue(),'1')
    await enter(modal,'Close')
    await enter(p,'Files')
    assert.deepEqual(await download(p,'Export private copy'),saved)
    assert.deepEqual(await download(p,'Export models'),await file('oil-app/models'))
    await enter(p,'Close')
    await enter(p,'Back')
    assert.equal(await focus(p),saved.trail.at(-1).focus)
    assert.deepEqual(await records(p),[saved])
  })
}

test('Saved copies reopen and export the original publications alongside current starters',async t=>{
  const page=await session(t)
  const originals=[]
  for(const [key,folder] of [['chain','build-chain'],['stdo','stdo'],['sidecar-calculus','sidecar-calculus']]){
    const project=await file(folder+'/rev-1/project')
    project.id='starter.'+key+'.retained'
    originals.push({project,folder})
  }
  await page.evaluate(copies=>{
    for(const {project} of copies)localStorage.setItem('multiverse.v1.project.'+project.id,JSON.stringify(project))
  },originals)
  await page.reload()
  for(const {project,folder} of originals){
    await enter(page,'Open '+project.name+' · '+project.id)
    await enter(page,'Files')
    assert.deepEqual(await download(page,'Export private copy'),project)
    assert.deepEqual(await download(page,'Export models'),await file(folder+'/rev-1/models'))
    await enter(page,'Close')
    await enter(page,'Projects')
    await enter(page,'Start '+project.name)
    await enter(page,'Files')
    const next=await download(page,'Export models')
    assert.ok(next.length&&next.every(model=>model.revision==='2'))
    await enter(page,'Close')
    await enter(page,'Projects')
    await enter(page,'Discard changes')
  }
  assert.deepEqual((await records(page)).sort((a,b)=>a.id.localeCompare(b.id)),
    originals.map(o=>o.project).sort((a,b)=>a.id.localeCompare(b.id)))
})

test('A clean reader opens a shared STDO view deliberately and keeps a separate local place across reload',async t=>{
  const writer=await session(t,1280)
  await enter(writer,'Start STDO investigation')
  await enter(writer,'Zoom in')
  await enter(writer,'Files')
  await enter(writer,'Share view')
  await writer.getByLabel('View name').fill('Admission')
  await enter(writer,'Add to project')
  const file=await download(writer,'Export project')
  const reader=await session(t,320,'dark')
  const picker=reader.waitForEvent('filechooser')
  await enter(reader,'Import JSON')
  await (await picker).setFiles({name:'project.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(file))})
  const label='Open STDO investigation · '+file.id
  await enter(reader,label)
  const [local]=await records(reader)
  assert.equal(local.project.view.selection,null)
  assert.deepEqual(local.project.trail,[])
  await enter(reader,'Files')
  await enter(reader,'Visit Admission')
  await reader.locator('.pv-inspector h2').filter({hasText:'Authority to start'}).waitFor()
  assert.equal(await reader.locator('.pv-zoom span').innerText(),'125%')
  await enter(reader,'Back')
  await reader.locator('.pv-saved').waitFor()
  await reader.getByRole('searchbox',{name:'Search project'}).fill('Reader only')
  await enter(reader,'Save')
  await reader.locator('.pv-saved').waitFor()
  await reader.reload()
  await enter(reader,label)
  assert.equal(await reader.getByRole('searchbox',{name:'Search project'}).inputValue(),'Reader only')
  await enter(reader,'Files')
  assert.deepEqual(await download(reader,'Export project'),file)
  await enter(reader,'Visit Admission')
  await enter(reader,'Back')
  assert.equal(await reader.getByRole('searchbox',{name:'Search project'}).inputValue(),'Reader only')
  assert.deepEqual(await records(writer),[])
})
