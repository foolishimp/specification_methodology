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
  ['STDO investigation','Authority to start'],['Project recovery','Missing evidence'],
  ['Multiverse roadmap','Try direct Back'],['Parallel work','B · Canvas & skins']
]
for(const [width,theme] of [[1280,'light'],[320,'dark']]){
  test('Five keyboard starters open above the fold without writing · '+width,async t=>{
    const page=await session(t,width,theme)
    const launch=button(page,'Start Parallel work')
    await launch.waitFor()
    assert.ok((await launch.boundingBox()).y<page.viewportSize().height)
    const blank=await button(page,'Create project').boundingBox()
    assert.ok(blank.y+blank.height<=page.viewportSize().height)
    const featured=page.getByRole('region',{name:'Start with an example'}).getByRole('button').first()
    assert.equal(await featured.getAttribute('aria-label'),'Start The build chain')
    assert.match(await featured.textContent(),/STDO Method[\s\S]*STDO Builder[\s\S]*Multiverse/)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
    assert.deepEqual(result.violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])]),[])
    for(const [name,selection] of starters){
      await enter(page,'Start '+name)
      const home=await button(page,'Projects').boundingBox()
      assert.ok(home.x+home.width<=(await button(page,'Save').boundingBox()).x)
      assert.equal(await focus(page),'location')
      assert.ok((await page.getByRole('region',{name:'Inspector'}).innerText()).includes(selection))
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
    assert.deepEqual(await download(page,'Export project'),first)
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
