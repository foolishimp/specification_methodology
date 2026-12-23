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
// setFiles delivers a file. Wait for the actual project or every exact revision to appear.
async function importToShelf(p,data){
  await file(p,data)
  if(data.format==='multiverse.project/1'){
    await button(p,'Open '+data.name+' · '+data.id).waitFor()
    return
  }
  for(const model of Array.isArray(data)?data:[data]){
    await p.getByRole('article')
      .filter({has:p.getByRole('heading',{name:model.title,exact:true})})
      .filter({has:p.getByText(model.owner+' · '+model.id,{exact:true})})
      .filter({has:p.getByText('Rev '+model.revision,{exact:true})}).waitFor()
  }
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
  await importToShelf(p,[source,records])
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
  const project=await download(p,'Export private copy')
  const models=await download(p,'Export models')
  assert.deepEqual(project,await saved(p))
  assert.deepEqual(models,[source,records])
  const previous=project.trail.at(-1)
  assert.equal(previous.focus,origin)
  assert.notEqual(previous.x,0)
  assert.ok(previous.zoom>1)
  const q=await session(t)
  await importToShelf(q,project)
  await importToShelf(q,[source,{...records,revision:'newer'}])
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
  await importToShelf(p,[{...source,items:[],links:[]},records])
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
  await importToShelf(p,{...source,items:[claim,other],links:[]})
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
  await importToShelf(p,[model,records])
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
  await importToShelf(q,{...model,links:[...model.links].reverse()})
  await importToShelf(q,{...records,items:[...records.items].reverse()})
  await importToShelf(q,await saved(p))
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

// The same project moves without its models. A newer source and an occupied
// identity are different conditions, even when all visible item names agree.
const room={format:'multiverse.model/1',id:'room',revision:'A',title:'Reading room',owner:'Library',
  summary:'Can another reader sit down?',items:[
    {id:'seat',title:'Seat availability',kind:'Conclusion',summary:'One more reader can sit down.',
      basis:'derived',requires:['vacancies'],evidence:[]},
    {id:'count',title:'Empty chairs',kind:'Observation',summary:'Three chairs were free.',
      basis:'observed',evidence:[{title:'Room check',source:'Desk log',detail:'Three free chairs at noon.'}]}
  ],links:[{from:'seat',kind:'input',input:'vacancies',label:'depends on',to:{model:'room',revision:'A',item:'count'}}]}
const otherRoom={...room,revision:'B',links:[],items:room.items.map(i=>({...i,summary:'Different observation',
  evidence:[{title:'Newer check',source:'Elsewhere',detail:'Different evidence'}]}))}
async function portableRoom(t){
  const original=await session(t)
  await importToShelf(original,room)
  await create(original,'Room study')
  await original.getByRole('checkbox',{name:/Reading room/}).check()
  await enter(original,'Add 1 model')
  await search(original,'Seat availability')
  await original.keyboard.press('Enter')
  await enter(inspector(original),/depends on/)
  await enter(inspector(original),/^Evidence · 1/)
  assert.equal(await where(original),'evidence')
  await original.keyboard.press('Control+s')
  await enter(original,'Files')
  return download(original,'Export private copy')
}

for(const via of ['import','refresh']){
  test('A missing source keeps evidence focus through save, export, overview and Back, then restores it on '+via,async t=>{
    const project=await portableRoom(t)
    const p=await session(t)
    await importToShelf(p,project)
    await importToShelf(p,otherRoom)
    await enter(p,/Open Room study/)
    assert.match(await inspector(p).innerText(),/Location unavailable/)
    assert.doesNotMatch(await p.innerText('body'),/Different evidence/)
    assert.equal(await where(p),'location')
    await p.keyboard.press('Control+s')
    assert.deepEqual(await saved(p),project)
    await enter(p,'Files')
    assert.deepEqual(await download(p,'Export private copy'),project)
    await p.keyboard.press('Escape')
    await enter(p,'Overview')
    await p.keyboard.press('Control+s')
    assert.deepEqual((await saved(p)).trail.at(-1),project.view)
    await enter(p,'Back')
    assert.equal(await where(p),'location')
    await p.keyboard.press('Control+s')
    assert.deepEqual(await saved(p),project)
    const before=await writes(p)
    if(via==='import')await file(p,room)
    else{
      const second=await p.context().newPage()
      await second.goto(entry+'#projects')
      await importToShelf(second,room)
      await second.close()
      await enter(inspector(p),'Refresh library')
    }
    await inspector(p).getByText('Three free chairs at noon.').waitFor()
    assert.equal(await where(p),'evidence')
    assert.ok(await p.evaluate(()=>document.activeElement.matches(':focus-visible')))
    assert.equal((await writes(p)).length,before.length+(via==='import'?1:0))
    await p.keyboard.press('Control+s')
    assert.deepEqual(await saved(p),project)
  })
}
test('A conflicting occupied revision explains clean-profile recovery without presenting it as a missing file',async t=>{
  const project=await portableRoom(t)
  const p=await session(t)
  await importToShelf(p,{...otherRoom,revision:'A'})
  await importToShelf(p,project)
  await enter(p,/Open Room study/)
  for(const view of ['blocked','overview']){
    if(view==='overview')await enter(p,'Overview')
    assert.match(await inspector(p).innerText(),/clean browser profile/i)
    assert.equal(await button(inspector(p),'Import JSON').count(),0)
    assert.doesNotMatch(await p.innerText('body'),/Different evidence|Different observation/)
  }
})

test('Swapping named inputs changes the visible and accessible role for each supplier in both directions',async t=>{
  for(const [index,roles] of [['start','end'],['end','start']].entries()){
    const model={...records,id:'meters',revision:'1',title:'Meter readings',items:[
      {...source.items[0],id:'change',title:'Net change',basis:'derived',requires:['start','end']},
      ...records.items.map((item,i)=>({...item,id:i?'south':'north',title:'Gauge'}))],
      links:roles.map((input,i)=>({from:'change',label:'reads',kind:'input',input,
        to:{model:'meters',revision:'1',item:i?'south':'north'}}))}
    const p=await session(t,{width:index?390:1360})
    await importToShelf(p,model)
    await create(p)
    await p.getByRole('checkbox',{name:/Meter readings/}).check()
    await enter(p,'Add 1 model')
    await search(p,'Net change')
    await p.keyboard.press('Enter')
    const map=p.getByRole('region',{name:'Project map'})
    async function assignment(role,id){
      const both=new RegExp(role+'.*'+id,'i')
      const edge=map.getByRole('group',{name:both})
      assert.equal(await edge.count(),1)
      assert.match((await edge.innerText()).replace(/\s+/g,' '),both)
      assert.match(await edge.innerText(),/reads/)
      const link=button(inspector(p),both)
      assert.equal(await link.count(),1)
      assert.match((await link.innerText()).replace(/\s+/g,' '),both)
      assert.match(await link.innerText(),/reads/)
      return link
    }
    await assignment(roles[1],'south')
    const first=await assignment(roles[0],'north')
    await accessible(t,p,'named inputs')
    await first.press('Enter')
    await assignment(roles[0],'north')
    await fit(p)
  }
})

async function assertArrowDirections(p){
  const degenerate=await p.locator('#project-map .pv-line').evaluateAll(lines=>lines.filter(line=>{
    // A zero-length final segment turns an auto-oriented SVG arrow to the right.
    const path=line.getAttribute('d')
    const prefix=path.replace(/[HV][^A-Za-z]+$/,'')
    if(prefix===path)return false
    const partial=line.cloneNode()
    partial.setAttribute('d',prefix)
    return line.getTotalLength()===partial.getTotalLength()
  }).length)
  assert.equal(degenerate,0,'Arrowheads must follow a nonempty final segment')
}

test('A labelled branch lines up with its destination, leaving room for the arrowhead',async t=>{
  const p=await session(t)
  await p.setViewportSize({width:1260,height:726})
  await create(p)
  await allModels(p)
  await assertArrowDirections(p)
  await search(p,'Choose a task')
  await p.keyboard.press('Enter')
  const map=p.getByRole('region',{name:'Project map'})
  await p.evaluate(()=>document.fonts.ready)
  for(const [label,title] of [['active-limit','Active limit'],['compares terms','Ticket lane'],
    ['checks rules','First match'],['compares names','First by name'],['tested by','Recorded checks']]){
    const edge=await map.locator('.pv-label').filter({hasText:label}).boundingBox()
    const item=await button(map,new RegExp('^'+title)).boundingBox()
    assert.ok(Math.abs((edge.y+edge.height/2)-(item.y+item.height/2))<2,label+' leads to '+title)
    assert.ok(item.x-edge.x-edge.width>10,label+' leaves the arrow visible')
  }
})

for(const count of [3,4]){
  test('Vertical branches leave the text and arrowhead of all '+count+' named inputs visible',async t=>{
    const p=await session(t)
    await p.setViewportSize({width:1360,height:890})
    const inputs=['assembly-hall','loading-yard','testing-room','storage-unit'].slice(0,count)
    const target=item=>({model:'plant',revision:'1',item})
    const model={...records,id:'plant',revision:'1',title:'Power readings',items:[
      {...source.items[0],id:'screen',title:'Daily display'},
      {...source.items[0],id:'total',title:'Total demand',basis:'derived',requires:inputs},
      ...inputs.map((_,i)=>({...records.items[0],id:'meter-'+i,title:'Supply '+i}))],
      links:[{from:'screen',label:'shows',kind:'relation',to:target('total')},
        ...inputs.map((input,i)=>({from:'total',label:'draws from',kind:'input',input,to:target('meter-'+i)}))]}
    await importToShelf(p,model)
    await create(p)
    await p.getByRole('checkbox',{name:/Power readings/}).check()
    await enter(p,'Add 1 model')
    await search(p,'Total demand')
    await p.keyboard.press('Enter')
    await p.evaluate(()=>document.fonts.ready)
    await assertArrowDirections(p)
    const map=p.getByRole('region',{name:'Project map'})
    const labels=map.getByRole('group',{name:/^Input /})
    const bounds=await labels.evaluateAll(nodes=>nodes.map(node=>{
      const rect=node.getBoundingClientRect()
      const text=node.querySelector('span')
      const box=text.getBoundingClientRect()
      return {left:rect.left,right:rect.right,textLeft:box.left,textRight:box.right,
        fits:text.scrollWidth<=text.clientWidth+1&&text.scrollHeight<=text.clientHeight+1}
    }).sort((a,b)=>a.left-b.left))
    assert.equal(bounds.length,count)
    for(let i=0;i<bounds.length;i++){
      assert.ok(bounds[i].fits,'Role and supplier fit inside the label')
      if(i)assert.ok(bounds[i].left>bounds[i-1].textRight&&bounds[i-1].right<bounds[i].textLeft,
        'Neither label covers its neighbour’s text')
    }
    for(const [i,input] of inputs.entries()){
      const edge=await map.getByRole('group',{name:new RegExp(input)}).boundingBox()
      const item=await button(map,new RegExp('^Supply '+i)).boundingBox()
      assert.ok(Math.abs((edge.x+edge.width/2)-(item.x+item.width/2))<2,input+' aligns with its supplier')
      assert.ok(item.y-edge.y-edge.height>11,input+' leaves the arrow visible')
    }
  })
}

async function holdImport(p){
  await p.evaluate(()=>{
    const read=File.prototype.text
    File.prototype.text=async function(){
      const text=await read.call(this)
      await new Promise(resolve=>{window.releaseFileRead=resolve})
      return text
    }
  })
  await file(p,source)
  await p.waitForFunction(()=>typeof window.releaseFileRead==='function')
}

test('A pending shelf import protects Create and Open, then leaves the project name focused',async t=>{
  const p=await session(t)
  await create(p)
  await enter(p,'Save')
  await enter(p,'Projects')
  await holdImport(p)
  const name=p.getByLabel('Project name',{exact:true})
  await name.fill('Second')
  assert.ok(await button(p,'Create project').isDisabled())
  assert.ok(await button(p,/Open Review/).isDisabled())
  assert.match(await p.getByRole('status').innerText(),/Reading.*local\.json/)
  await name.press('Enter')
  assert.ok(await name.isVisible())
  await p.evaluate(()=>window.releaseFileRead())
  await p.getByRole('heading',{name:source.title,exact:true}).waitFor()
  assert.ok(await name.evaluate(el=>el===document.activeElement))
  assert.equal(await name.inputValue(),'Second')
  assert.ok(await button(p,'Create project').isEnabled())
  assert.ok(await button(p,/Open Review/).isEnabled())
  await name.press('Enter')
  await p.getByRole('heading',{name:'Second',exact:true}).waitFor()
  assert.ok(await p.getByRole('checkbox',{name:/Archive.*Rev v1/}).isVisible())
})

test('Leaving the shelf cancels a pending file read without importing into a later visit',async t=>{
  const p=await session(t)
  await holdImport(p)
  await enter(p,'World Builder')
  const link=p.getByRole('link',{name:'Projects'})
  await link.waitFor()
  await p.evaluate(()=>window.releaseFileRead())
  await link.press('Enter')
  await p.getByRole('heading',{name:'Projects',exact:true}).waitFor()
  assert.equal(await p.getByRole('heading',{name:source.title,exact:true}).count(),0)
  assert.deepEqual(await writes(p),[])
})
