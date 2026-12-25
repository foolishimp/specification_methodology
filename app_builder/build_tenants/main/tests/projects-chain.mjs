// T-008 · Distinguish visiting the Save route from a real project write.
import assert from 'node:assert/strict'
import {after,before,test} from 'node:test'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import {pin,stamp} from '../code/projects/model.ts'

const entry=new URL('../dist/index.html',import.meta.url).href
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>{await browser?.close()})
const button=(root,name)=>root.getByRole('button',{name,exact:typeof name==='string'})
const enter=(root,name)=>button(root,name).press('Enter')
const records=p=>p.evaluate(()=>Object.values(localStorage).map(JSON.parse))
const writes=p=>p.evaluate(()=>window.writes)

async function session(t,width,colorScheme){
  const context=await browser.newContext({offline:true,serviceWorkers:'block',reducedMotion:'reduce',
    viewport:{width,height:820},hasTouch:width<500,colorScheme})
  const errors=[]
  context.on('weberror',e=>errors.push(e.error().message))
  context.on('request',r=>{if(r.method()!=='GET'||r.url().split('#')[0]!==entry)errors.push(r.url())})
  t.after(async()=>{await context.close();assert.deepEqual(errors,[])})
  const p=await context.newPage()
  p.setDefaultTimeout(5000)
  await p.addInitScript(()=>{
    window.writes=[]
    for(const op of ['setItem','removeItem','clear']){
      const fn=Storage.prototype[op]
      Storage.prototype[op]=function(...args){window.writes.push(op);return fn.apply(this,args)}
    }
  })
  await p.goto(entry+'#projects')
  return p
}

const map=p=>p.getByRole('region',{name:'Project map'})
const links=p=>p.getByRole('region',{name:'Connections between models'})
async function checkModels(p,models){
  const area=map(p)
  const cards=area.getByRole('button')
  assert.equal(await cards.count(),models.length)
  // Check the initial drawing, before scrolling, panning or activating a model.
  assert.ok(await area.evaluate(el=>{
    const bounds=el.getBoundingClientRect()
    const boxes=[...el.querySelectorAll('button')].map(card=>card.getBoundingClientRect())
    return boxes.every((a,i)=>a.left>=bounds.left&&a.right<=bounds.right&&a.top>=bounds.top&&a.bottom<=bounds.bottom&&
      boxes.every((b,j)=>i===j||a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top))
  }),'Model cards must fit without overlapping')
  for(const [i,m] of models.entries()){
    const text=await cards.nth(i).innerText()
    assert.ok(text.includes(m.id)&&text.includes('Rev '+m.revision))
    assert.ok(await cards.nth(i).isEnabled())
  }
  const expected=models.reduce((n,m)=>n+m.links.filter(l=>l.to.model!==m.id||l.to.revision!==m.revision).length,0)
  assert.equal(await links(p).getByRole('listitem').count(),expected)
  assert.ok(await links(p).evaluate(el=>el.scrollWidth<=el.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth))
}

for(const [width,theme] of [[1344,'light'],[320,'dark']]){
  test('Open any build chain model on the initial map, then restore zoom, pan and focus · '+width,async t=>{
    const p=await session(t,width,theme)
    const models=JSON.parse(await readFile(new URL('../../../examples/build-chain/models.json',import.meta.url),'utf8'))
    await enter(p,'Start The build chain')
    await enter(p,'Overview')
    await checkModels(p,models)
    const {violations,incomplete}=await new AxeBuilder({page:p}).include('.pv-work')
      .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
    t.diagnostic(theme+' overview · '+incomplete.length+' inconclusive')
    assert.deepEqual(violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])]),[])
    const cards=map(p).getByRole('button')
    for(const [i,m] of models.entries()){
      const title=cards.nth(i).locator('strong')
      assert.ok(await title.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1))
      if(width<500)await cards.nth(i).tap()
      else await cards.nth(i).click()
      await p.getByRole('region',{name:'Inspector'}).getByRole('heading',{name:m.title,exact:true}).waitFor()
      const inner=p.getByRole('region',{name:'Connections within this model'})
      await inner.waitFor()
      const local=m.links.filter(l=>l.to.model===m.id&&l.to.revision===m.revision)
      assert.equal(await inner.getByRole('listitem').count(),local.length)
      assert.equal(await map(p).getByRole('button').count(),m.items.length)
      assert.equal(await map(p).locator('.pv-label').count(),0)
      for(const [k,l] of local.entries()){
        const row=inner.getByRole('listitem').nth(k)
        assert.ok((await row.innerText()).includes(l.label))
        const ends=row.getByRole('button')
        assert.ok((await ends.first().innerText()).includes(l.from))
        assert.ok((await ends.last().innerText()).includes(l.to.item))
      }
      await enter(p,'Back')
      assert.ok(await cards.nth(i).evaluate(el=>el===document.activeElement))
    }
    await enter(p,'Zoom in')
    await map(p).press('ArrowRight')
    await cards.nth(0).press('Enter')
    await enter(p,'Back')
    assert.equal(await map(p).evaluate(el=>el.style.backgroundPosition),'48px 0px')
    assert.equal(await p.locator('.pv-zoom span').innerText(),'125%')
    await enter(p,'Reset map')
    await checkModels(p,models)
    assert.deepEqual(await writes(p),[])
  })
}

test('The same map resizes after opening a model and after Back',async t=>{
  const p=await session(t,1344,'light')
  await enter(p,'Start The build chain')
  await map(p).evaluate(el=>{window.originalMap=el})
  await enter(p,'Overview')
  assert.ok(await map(p).evaluate(el=>el===window.originalMap))
  await map(p).getByRole('button').first().press('Enter')
  await p.setViewportSize({width:390,height:844})
  await p.locator('.pv-map-panel.pv-narrow').waitFor()
  await enter(p,'Back')
  const cards=map(p).getByRole('button')
  await cards.last().waitFor()
  assert.ok(await map(p).evaluate(el=>el===window.originalMap))
  assert.equal((await cards.first().boundingBox()).x,(await cards.last().boundingBox()).x)
  await cards.last().press('Enter')
  await p.setViewportSize({width:1344,height:820})
  await p.locator('.pv-map-panel:not(.pv-narrow)').waitFor()
  await enter(p,'Back')
  await p.waitForFunction(()=>{
    const [a,b]=document.querySelectorAll('#project-map button')
    return b&&b.getBoundingClientRect().x>a.getBoundingClientRect().x
  })
  assert.ok(await map(p).evaluate(el=>el===window.originalMap))
  assert.deepEqual(await writes(p),[])
})

async function upload(p,data){
  const picker=p.waitForEvent('filechooser')
  await enter(p,'Import JSON')
  await (await picker).setFiles({name:'archive.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
}
function archive(length=7){
  const models=Array.from({length},(_,i)=>({
    format:'multiverse.model/1',id:'record-'+i,revision:String(i+2),title:'Archive '+i,owner:'Curator',
    summary:'Synthetic model '+i,items:[{id:'file-'+i,title:'Letter '+i,kind:'Note',summary:'Archive note',basis:'observed',evidence:[]}],
    links:[]
  }))
  const pairs=[[0,1],[0,2],[2,3],[2,4],[3,4],[4,5],[5,4],[3,6],[1,6],[5,6],[0,2]]
  models[0].items[0].requires=['original-source']
  for(const [i,[from,to]] of pairs.entries()){
    models[from].links.push({from:'file-'+from,to:{...pin(models[to]),item:'file-'+to},
      kind:i===10?'input':'relation',label:'Route '+i,...(i===10?{input:'original-source'}:{})})
  }
  const project={format:'multiverse.project/1',id:'archive',name:'Collection',
    members:models.map(m=>({...pin(m),stamp:stamp(m)})),kept:[],trail:[],
    view:{active:null,selection:null,query:'',layer:'map',scrollY:0,focus:'location',x:0,y:0,zoom:1}}
  return {models,project,pairs}
}

// T-009 · A larger map of models must remain readable even when the viewport
// has less height than the model grid and the separate connections area.
test('The map scrolls to the thirteenth model at full size and restores keyboard focus',async t=>{
  const p=await session(t,1024,'light')
  await p.setViewportSize({width:1024,height:768})
  const {models,project}=archive(13)
  await upload(p,models)
  await p.getByRole('heading',{name:'Archive 12'}).waitFor()
  await upload(p,project)
  await enter(p,'Open Collection · archive')
  const baseline=await writes(p)
  for(const width of [1024,900,1280]){
    await p.setViewportSize({width,height:768})
    await p.waitForFunction(()=>{
      const panel=document.querySelector('#project-map')
      const card=panel.querySelector('button')
      // The old grid can still be at 100% while the resize observer is pending.
      const grid=panel.querySelector('.pv-geometry')
      return grid.offsetWidth<=panel.clientWidth&&Math.abs(card.getBoundingClientRect().width-card.offsetWidth)<1
    },null,{timeout:1800})
    await checkModels(p,models)
  }
  const panel=map(p),cards=panel.getByRole('button')
  await cards.first().focus()
  for(let i=1;i<models.length;i++)await p.keyboard.press('Tab')
  const visible=async locator=>assert.ok(await locator.evaluate(el=>{
    const r=el.getBoundingClientRect()
    return el===document.activeElement&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  }))
  await visible(cards.last())
  await p.keyboard.press('Enter')
  await enter(p,'Back')
  await visible(cards.last())
  await p.keyboard.press('Tab')
  await visible(button(p,'Zoom out'))
  await links(p).getByRole('button').first().focus()
  await visible(links(p).getByRole('button').first())
  assert.deepEqual(await writes(p),baseline)
})

async function clearLabels(p){
  await p.evaluate(()=>document.fonts.ready)
  assert.ok(await map(p).evaluate(panel=>{
    const boxes=[...panel.querySelectorAll('button,.pv-label')].map(el=>el.getBoundingClientRect())
    return boxes.every((a,i)=>boxes.every((b,j)=>i===j||a.left>=b.right||a.top>=b.bottom||a.right<=b.left||a.bottom<=b.top))
  }),'Labels and cards must stay separate')
}

test('Two nearby incoming relationships get distinct label positions',async t=>{
  const p=await session(t,1024,'dark')
  await p.setViewportSize({width:1024,height:768})
  const {models,project}=archive()
  const model=models[0],destination={...pin(model),item:'review'}
  model.items=['review','earlier','early'].map(id=>({...model.items[0],requires:undefined,id,title:id}))
  model.links=['needs review','ask about review'].map((label,i)=>({from:model.items[i+1].id,to:destination,label,kind:'relation'}))
  project.members=[{...pin(model),stamp:stamp(model)}]
  project.view={...project.view,active:pin(model),selection:destination}
  await upload(p,model)
  await p.getByRole('heading',{name:'Archive 0'}).waitFor()
  await upload(p,project)
  await enter(p,'Open Collection · archive')
  assert.equal(await map(p).locator('.pv-label').count(),2)
  await clearLabels(p)
})

test('A broad fan uses both sides of the selected item without reversing its outgoing links',async t=>{
  const p=await session(t,1280,'light')
  await p.setViewportSize({width:1280,height:800})
  const {models,project}=archive(8)
  models[0].items[0].requires=undefined
  models[0].items[0].title='Archive receipt history'
  for(const [i,m] of models.entries())m.links=i?[]:models.slice(1).map((dest,j)=>({
    from:'file-0',to:{...pin(dest),item:'file-'+(j+1)},label:'Open file '+(j+1),kind:'relation'
  }))
  project.members=models.map(m=>({...pin(m),stamp:stamp(m)}))
  project.view={...project.view,active:pin(models[0]),selection:{...pin(models[0]),item:'file-0'}}
  await upload(p,models)
  await p.getByRole('heading',{name:'Archive 7'}).waitFor()
  await upload(p,project)
  await enter(p,'Open Collection · archive')
  await clearLabels(p)
  const panel=map(p)
  assert.equal(await panel.getByRole('button').count(),8)
  assert.ok(await panel.evaluate(el=>{
    const active=el.querySelector('[aria-current]').getBoundingClientRect()
    const paths=[...el.querySelectorAll('path.pv-line')]
    const ends=paths.map(path=>{
      const length=path.getTotalLength()
      const end=path.getPointAtLength(length),before=path.getPointAtLength(length-3)
      return end.x-before.x+end.y-before.y
    })
    return active.width>150&&ends.length===7&&ends.some(x=>x>0)&&ends.some(x=>x<0)
  }))
  const title=panel.locator('[aria-current] strong')
  assert.ok(await title.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1))
  await p.setViewportSize({width:320,height:820})
  await p.locator('.pv-map-panel.pv-narrow').waitFor()
  await clearLabels(p)
  assert.ok(await title.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1))
  assert.ok(await panel.evaluate(el=>[...el.querySelectorAll('button')].every(card=>
    card.getBoundingClientRect().height>=73)))
})

test('Repeated pairs and a reverse connection keep separate labels, roles and exact endpoints',async t=>{
  const p=await session(t,390,'light')
  const {models,project,pairs}=archive()
  await upload(p,models)
  await p.getByRole('heading',{name:'Archive 6'}).waitFor()
  await upload(p,project)
  await enter(p,'Open Collection · archive')
  await checkModels(p,models)
  for(const [i,[from,to]] of pairs.entries()){
    const row=links(p).getByRole('listitem').filter({has:p.getByText('Route '+i,{exact:true})})
    const ends=row.getByRole('button')
    assert.equal(await ends.count(),2)
    for(const [index,n] of [from,to].entries()){
      const text=await ends.nth(index).innerText()
      assert.ok(text.includes('record-'+n)&&text.includes('Rev '+(n+2))&&text.includes('file-'+n))
    }
    if(i===10)assert.match(await row.innerText(),/original-source/)
    assert.ok(await row.evaluate(el=>[...el.querySelectorAll('button')].every(b=>b.scrollWidth<=b.clientWidth+1)))
  }
  const reverse=links(p).getByRole('listitem').filter({hasText:'Route 6'})
  await enter(reverse,/Letter 4/)
  await p.getByRole('region',{name:'Inspector'}).getByRole('heading',{name:'Letter 4'}).waitFor()
  await enter(p,'Back')
  assert.ok(await button(reverse,/Letter 4/).evaluate(el=>el===document.activeElement))
})

test('An unavailable archive revision stays unavailable in cards and connection targets',async t=>{
  const p=await session(t,1344,'dark')
  const {models,project}=archive()
  await upload(p,[...models.slice(0,6),{...models[6],revision:'99'}])
  await p.getByText('Rev 99',{exact:true}).waitFor()
  await upload(p,project)
  await enter(p,'Open Collection · archive')
  assert.ok(await button(map(p),/record-6/).isDisabled())
  const blocked=links(p).getByRole('listitem').filter({hasText:'Route 7'})
  assert.ok(await button(blocked,/record-6/).isDisabled())
  assert.match(await blocked.innerText(),/Rev 8/)
  assert.doesNotMatch(await p.locator('.pv-work').innerText(),/Letter 6|Archive 6|Rev 99/)
})

test('A shortcut across levels has a separate row and opens the precise item by keyboard',async t=>{
  const p=await session(t,1280,'dark')
  const {models,project}=archive()
  const model={...models[0],items:models.slice(0,4).map(m=>m.items[0])}
  model.links=[[0,1],[1,2],[2,3],[0,3]].map(([a,b])=>({
    from:'file-'+a,to:{...pin(model),item:'file-'+b},label:'Read '+a+' to '+b,kind:'relation'
  }))
  await upload(p,model)
  await p.getByRole('heading',{name:'Archive 0'}).waitFor()
  await upload(p,{...project,members:[{...pin(model),stamp:stamp(model)}]})
  await enter(p,'Open Collection · archive')
  await enter(map(p),/Archive 0/)
  const shortcut=p.getByRole('region',{name:'Connections within this model'}).getByRole('listitem').filter({hasText:'Read 0 to 3'})
  await enter(shortcut,/Letter 3/)
  await p.getByRole('region',{name:'Inspector'}).getByRole('heading',{name:'Letter 3'}).waitFor()
  assert.ok(await map(p).locator('.pv-label').count()>0)
  await enter(p,'Back')
  assert.ok(await button(shortcut,/Letter 3/).evaluate(el=>el===document.activeElement))
})

for(const [width,theme] of [[1344,'light'],[390,'dark']]){
  test('The build chain preserves its saved question across a Save branch and Back · '+width,async t=>{
    const p=await session(t,width,theme)
    const launch=button(p,'Start The build chain')
    if(width<500)await launch.tap()
    else await launch.press('Enter')
    const source=JSON.parse(await readFile(new URL('../../../examples/build-chain/project.json',import.meta.url),'utf8'))
    const inspector=p.getByRole('region',{name:'Inspector'})
    const question='Can replay change a saved project?'
    const selected=(root,name)=>root.getByRole('heading',{name,exact:true}).waitFor()
    await selected(inspector,question)
    assert.deepEqual(await writes(p),[])
    await enter(p,'Play')
    const d=p.getByRole('dialog',{name:'Play and replay'})
    await selected(d,'The effect boundary')
    for(const title of ['A session brief','Select the frame','UX routes','Keep the project intact']){
      await enter(d,'Next step')
      await selected(d,title)
    }
    await enter(d,/choose Save.*Save a project/i)
    await selected(d,'Save a project')
    const delta=d.getByRole('region',{name:'Compare routes'})
    assert.match(await delta.innerText(),/First difference at step 6/)
    assert.match(await delta.innerText(),/Replay a trail/)
    await enter(d,/requests.*Request a write/i)
    await selected(d,'Request a write')
    await enter(d,/checks.*Confirm the save/i)
    await selected(d,'Confirm the save')
    await enter(d,'Original')
    await selected(d,'Observe storage')
    await enter(d,'Next step')
    await selected(d,question)
    await p.keyboard.press('Escape')
    assert.ok(await button(p,'Play').evaluate(el=>el===document.activeElement))
    await selected(inspector,question)
    assert.deepEqual(await writes(p),[])
    assert.deepEqual(await records(p),[])
    await enter(p,'Save')
    await p.getByText('Saved',{exact:true}).waitFor()
    const [saved]=await records(p)
    assert.match(saved.id,/^starter\.chain\./)
    assert.deepEqual(saved,{...source,id:saved.id})
    assert.deepEqual(saved.view.selection,{model:'multiverse',revision:'2',item:'answer'})
    assert.deepEqual(await writes(p),['setItem'])
    await enter(p,'Back')
    await selected(inspector,'Observe storage')
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.place),source.trail.at(-1).focus)
    await enter(p,'Projects')
    await enter(p,'Discard changes')
    assert.deepEqual(await records(p),[saved])
    assert.deepEqual(await writes(p),['setItem'])
    await p.reload()
    await enter(p,'Open The build chain · '+saved.id)
    await selected(inspector,question)
    assert.match(await button(p,'Show trail').innerText(),/8/)
    assert.deepEqual(await records(p),[saved])
    assert.deepEqual(await writes(p),[])
  })
}
