import assert from 'node:assert/strict'
import {test} from 'node:test'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve,join} from 'node:path'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {access} from '../code/observation/editor.mjs'
import {places} from '../studies/world-canvas/places.mjs'
import {capture,position,resolvePosition} from '../studies/world-canvas/visits.mjs'
import {blank,fresh,read,step} from '../studies/world-canvas/workspace.mjs'
import {harbour} from '../studies/world-canvas/examples.mjs'
import {encode} from '../studies/world-canvas/candidate/machine.ts'
import {wheelIntent} from '../studies/navigation-calculus-5/input.mjs'
import {cameraInput} from '../studies/world-canvas/navigation.mjs'
import {defaults} from '../studies/world-canvas/tuning.mjs'
import {divider,leaves,slots,nextPane,resize} from '../studies/world-canvas/layout.mjs'
import policy from '../design/editor/controls.json' with {type:'json'}

test('the editor implements the atlas signals in every projected mode',()=>{
  const signals={fine:{deltaY:9},detent:{deltaY:120},lateral:{deltaX:9,deltaY:60},pinch:{ctrlKey:true,deltaY:9}}
  for(const preference of ['auto','trackpad','mouse']){
    for(const [signal,event] of Object.entries(signals)){
      const expected=wheelIntent(event,preference)
      assert.equal(policy.rules.input[preference][signal],expected)
      const before={x:0,y:0,k:1},point={x:31,y:-47}
      let after
      const handler=cameraInput({preference,size:{w:800,h:600},setCamera:f=>{after=f(before)}})
      handler.wheel(event,point,wheelIntent(event,handler.preference))
      if(expected==='pan')assert.deepEqual(after,{x:event.deltaX??0,y:event.deltaY,k:1})
      else {
        assert.ok(after.k<1)
        for(const axis of ['x','y'])assert.ok(Math.abs(after[axis]+point[axis]/after.k-point[axis])<1e-8)
      }
    }
  }
})
test('wheel forward zooms in on either target with vertical, Shift and inverted device readings',()=>{
  for(const scope of ['canvas','pointer'])for(const shifted of [false,true]){
    const target=shifted?policy.rules.switchTarget[scope]:scope
    for(const inverted of [false,true])for(const forward of [true,false]){
      const delta=(forward!==inverted?-120:120)
      const axes=shifted?[[0,delta],[delta,0],[delta,-delta/60]]:[[0,delta]]
      for(const [deltaX,deltaY] of axes){
        const event={deltaX,deltaY,shiftKey:shifted,webkitDirectionInvertedFromDevice:inverted}
        let scale
        const handler=cameraInput({preference:'auto',size:{w:800,h:600},
          tuning:{...defaults,scope},
          setCamera:f=>{assert.equal(target,'canvas');scale=f({x:0,y:0,k:1}).k},
          localZoom:(id,factor)=>{assert.equal(target,'pointer');scale=factor}})
        handler.wheel(event,{x:0,y:0},wheelIntent(event,'auto'),'east',target)
        assert.equal(scale,Math.exp((forward?120:-120)*.00235))
      }
    }
  }
})
test('nested splits consume only fresh slots and resize leaves every slot in place',()=>{
  assert.deepEqual(slots,['A','B','C','D'])
  for(let bits=0;bits<8;bits++){
    const ids=['A',...slots.slice(1).filter((_,i)=>bits&(1<<i)).reverse()]
    const tree=ids.reduce((a,b)=>({axis:'y',ratio:divider.centre,a,b}))
    assert.equal(nextPane(tree),slots.find(id=>!ids.includes(id))??null)
    for(const ratio of [-100,5040,10001]){
      const moved=resize(tree,'',ratio)
      assert.deepEqual(leaves(moved),ids)
      if(tree!=='A')assert.equal(moved.ratio,Math.max(1800,Math.min(8200,ratio)))
    }
  }
})

const url=pathToFileURL(resolve('dist/multiverse-lab/world-canvas/index.html')).href
const button=(p,name)=>p.getByRole('button',{name,exact:true})
const click=(p,name)=>button(p,name).click()
const region=(p,name)=>p.getByRole('region',{name,exact:true})
const prefix='multiverse.private.views.1.'
const pose={camera:{x:0,y:0,k:1},mode:'map',motion:'Instant',detailMode:'Automatic',hud:['Location']}
test('an abandoned draft never resolves to a later edit, including after a private restart',async()=>{
  const reader=access().connect()
  let s=step(fresh(blank()),{type:'custom',id:'shelf',name:'Books',purpose:'Count books',operation:'measure',unit:'books'})
  s=step(s,{type:'place',model:s.project.library[0],id:'count',x:0,y:0})
  const edit=(s,value)=>step(s,{type:'input',id:'count',node:'first',key:'value',value})
  const eight=edit(s,'8'),visit=capture(eight,pose,null,'How many books?','')
  const previous=step(eight,{type:'undo'})
  const redo=step(previous,{type:'redo'})
  assert.deepEqual(position(resolvePosition(redo,visit,reader)),position(eight))
  const store=new Map()
  const views=places({setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)})
  const key=await views.save({name:'Library',main:{s:previous,pose:{...pose,visits:{kept:[visit],trail:[]}}}})
  const {main}=await views.open(key,reader,reader)
  for(const source of [previous,main.s]){
    const changed=edit(source,'12')
    assert.throws(()=>resolvePosition(changed,main.pose.visits.kept[0],reader),/unavailable/)
    assert.ok(read(changed).app.revision>visit.revision)
    assert.equal(read(step(changed,{type:'run'})).event.value,'12 books')
    assert.equal(changed.project.runs.length,0)
  }
})

test('draft identity survives intervening moves and separate edits to another application',()=>{
  const reader=access().connect()
  const wind=(s,value)=>step(s,{type:'input',id:'wind',node:'power',key:'value',value})
  const first=wind(fresh(harbour()),'15')
  const prior=step(first,{type:'undo'})
  const moved=step(prior,{type:'move',id:'wind',x:32,y:0})
  const other=step(moved,{type:'activate',id:'industrial'})
  const renamed=step(other,{type:'rename',name:'Factory'})
  const active=step(renamed,{type:'activate',id:'terminal'})
  const replacement=wind(active,'20')
  assert.throws(()=>resolvePosition(replacement,position(first),reader),/unavailable/)
  assert.equal(position(replacement).revision,position(first).revision+1)
  assert.equal(position(renamed).revision,position(other).revision+1)
})

test('the inspected placement may belong to a different application and must retain its owner revision',()=>{
  const reader=access().connect()
  const s=fresh(harbour())
  const root=s.project.apps[1].units[0]
  const visit=capture(s,pose,{path:[root],trail:root.name},'Inspect a neighbouring application','')
  assert.deepEqual(position(resolvePosition(s,visit,reader)),position(s))
  const other=step(s,{type:'activate',id:'industrial'})
  const renamed=step(other,{type:'rename',id:root.id,name:'New tank'})
  assert.throws(()=>resolvePosition(renamed,visit,reader),/unavailable/)
})

test('return refuses a missing event, a stale draft, a missing path and a revoked grant',()=>{
  const grant=access(),reader=grant.connect()
  const draft=fresh(harbour()),run=step(draft,{type:'run'})
  const source=position(run)
  const changed=step(run,{type:'input',id:'wind',node:'power',key:'value',value:'15'})
  const newer=step(changed,{type:'run'})
  assert.throws(()=>resolvePosition(newer,position(draft),reader),/unavailable/)
  assert.throws(()=>resolvePosition(newer,{...source,event:'wrong'},reader),/unavailable/)
  assert.throws(()=>resolvePosition(newer,{...source,path:['missing']},reader),/unavailable/)
  const returned=resolvePosition(newer,source,reader)
  assert.deepEqual(position(returned),source)
  assert.equal(returned.project,newer.project)
  grant.replace(false)
  assert.throws(()=>resolvePosition(newer,source,reader),/changed/)
})
test('two stores on one shared editor, restart, revoked access and damaged history',async()=>{
  const store=()=>Object.create({
    getItem(k){return this[k]??null},setItem(k,v){this[k]=v},removeItem(k){delete this[k]}
  })
  const ada=store(),ben=store(),owner=access(),peer=access()
  const run=s=>step(s,{type:'run'})
  const change=s=>step(s,{type:'input',id:'wind',node:'power',key:'value',value:'15'})
  const seed=run(fresh(harbour()))
  const expected=encode(run(change(run(fresh(harbour())))).project)
  const main={s:seed,pose},layout={main,tree:{a:'A',b:'B',axis:'x',ratio:5000},peers:{B:{...main,linked:false,follow:false}}}
  const id=await places(ada).save({...layout,name:'Earlier'})
  const second=await places(ben).save({main,name:'My area'})
  const original=JSON.stringify(ben)
  const updated=run(change(seed))
  const branch=step(updated,{type:'duplicate',id:'east',name:'East'})
  await places(ada).save({...layout,main:{s:branch,pose},name:'Branch'})
  assert.equal(encode(updated.project),expected)
  assert.equal(places(ada).list().length,2)
  assert.equal(JSON.stringify(ben),original)
  assert.doesNotMatch(ada[id],/trace|grant|answer|15,894/)
  const saved=JSON.parse(ada[id])
  ada[id]=JSON.stringify({...saved,tree:{...saved.tree,b:'A'}})
  await assert.rejects(places(ada).open(id,owner.connect(),peer.connect()))
  ada[id]=JSON.stringify({...saved,tree:{...saved.tree,ratio:9999}})
  await assert.rejects(places(ada).open(id,owner.connect(),peer.connect()))
  ada[id]=JSON.stringify({name:saved.name,main:saved.main,other:saved.peers.B.address,
    ratio:50,linked:false,follow:false})
  const legacy=await places(ada).open(id,owner.connect(),peer.connect())
  assert.deepEqual(legacy.tree,layout.tree)
  assert.equal(encode(legacy.peers.B.s.project),encode(seed.project))
  ada[id]=JSON.stringify(saved)
  const opened=places(ada).open(id,owner.connect(),peer.connect())
  peer.replace(false)
  assert.match((await opened).issue,/changed/)
  const resumed=await places(ada).open(id,owner.connect(),peer.connect())
  assert.deepEqual(resumed.peers,{})
  assert.equal(resumed.tree,'A')
  assert.match(resumed.issue,/withheld/)
  assert.equal(encode(resumed.main.s.project),encode(seed.project))
  ada[id]='{'
  assert.ok(places(ada).list().some(row=>row.broken))
  await assert.rejects(places(ada).open(id,owner.connect(),peer.connect()))
  places(ada).forget()
  assert.equal(places(ada).list().length,0)
  assert.equal(JSON.stringify(ben),original)
  assert.equal((await places(ben).open(second,owner.connect(),peer.connect())).name,'My area')
  await assert.rejects(places({getItem(){throw Error('Storage denied')}}).open(second,owner.connect(),peer.connect()),/denied/)
})
test('real authoring with independent cameras, a retained calculation and two durable browser profiles',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'mv-views-'))
  const errors=[]
  let c
  t.after(async()=>{await c?.close();await rm(dir,{recursive:true,force:true})})
  const start=async (who,withheld=false)=>{
    await c?.close()
    c=await chromium.launchPersistentContext(join(dir,who),{offline:true,headless:true,reducedMotion:'reduce',viewport:{width:1440,height:940}})
    const p=c.pages()[0]
    p.on('pageerror',e=>errors.push(e.message))
    p.setDefaultTimeout(3500)
    if(withheld)await p.addInitScript(()=>{
      const observer=new MutationObserver(()=>{
        if(!document.head)return
        observer.disconnect()
        const meta=document.createElement('meta')
        meta.name='mv-withhold-comparison';document.head.append(meta)
      })
      observer.observe(document,{childList:true,subtree:true})
    })
    await p.goto(url)
    return p
  }
  let p=await start('ada')
  const save=async name=>{
    await click(p,'Save place')
    await p.getByLabel('View name').fill(name)
    await click(p,'Save view')
    await p.getByRole('dialog').waitFor({state:'hidden'})
  }
  await click(p,'Harbour Works')
  await click(p,'Run app')
  await click(p,'Split right')
  const left=region(p,'Canvas'),right=region(p,'Comparison canvas')
  const camera=board=>board.locator('.plane').getAttribute('style')
  const original=await camera(right)
  await left.press('ArrowLeft')
  await left.press('+')
  assert.equal(await camera(right),original)
  await click(p,'Link subject')
  await click(left,'Inspect Electrical energy in Energy terminal')
  assert.equal(await button(right,'Inspect Electrical energy in Energy terminal').getAttribute('aria-pressed'),'true')
  await click(p,'Link subject')
  const power=p.getByLabel('Power · kW',{exact:true})
  await power.fill('15');await power.press('Enter')
  await click(p,'Run app')
  await p.locator('.playback').getByText(/15,891/).waitFor()
  await region(p,'Comparison').getByText(/Recorded simulation.*15,894/).waitFor()
  await click(right,'HUD')
  await click(right,'Activity')
  await click(right,'Minimap')
  await click(right,'Copilot')
  await click(right,'Observations')
  await right.getByText(/Copilot disconnected/).waitFor()
  await click(right,'Move')
  await click(right,'Resize')
  await click(right,'Hide')
  await click(left,'List')
  await left.getByRole('list').waitFor()
  await save('Wind comparison')
  if(process.env.MV_SHOTS)await p.screenshot({path:join(process.env.MV_SHOTS,'split.png')})
  await click(p,'Duplicate app')
  await click(p,'Create copy')
  await click(p,'Run app')
  await save('East branch')
  p=await start('ben')
  assert.equal(await p.getByText(/Wind comparison/).count(),0)
  await click(p,'Harbour Works')
  await save('Ben area')
  p=await start('ada')
  await p.getByRole('button',{name:/Wind comparison/}).click()
  await region(p,'Comparison').getByText(/Recorded simulation.*15,894/).waitFor()
  await region(p,'Canvas').getByRole('list').waitFor()
  await p.setViewportSize({width:390,height:844})
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  if(process.env.MV_SHOTS)await p.screenshot({path:join(process.env.MV_SHOTS,'narrow.png')})
  await click(p,'Follow live')
  await region(p,'Comparison').getByText(/Recorded simulation.*15,891/).waitFor()
  p=await start('ada',true)
  await p.getByRole('button',{name:/Wind comparison/}).click()
  await p.getByText(/Access withheld/).waitFor()
  assert.equal(await region(p,'Comparison canvas').count(),0)
  await p.locator('.playback').getByText(/15,891/).waitFor()
  await p.evaluate(key=>localStorage.setItem(Object.keys(localStorage).find(k=>k.startsWith(key)),'{'),prefix)
  await p.reload()
  await p.getByText('Damaged saved view').waitFor()
  p=await start('ben')
  await p.getByRole('button',{name:/Ben area/}).click()
  assert.equal(await region(p,'Comparison canvas').count(),0)
  assert.deepEqual(errors,[])
})
test('coincident centres are discoverable with an ordered page in the actual editor',async t=>{
  const browser=await chromium.launch()
  t.after(()=>browser.close())
  const p=await browser.newPage()
  p.setDefaultTimeout(3000)
  await p.goto(url)
  const project=harbour()
  const model=project.apps[0].units[0]
  const extras=Array.from({length:1000},(_,i)=>({id:'other'+i,name:'Area '+i,revision:1,wires:[],
    units:[{...model,id:'p'+i,x:0,y:0}]}))
  const doc=encode({...project,apps:[...project.apps,...extras]})
  await p.locator('input[type=file]').setInputFiles({name:'dense.json',mimeType:'application/json',buffer:Buffer.from(doc)})
  const board=region(p,'Canvas')
  await board.locator('.cluster').first().waitFor()
  assert.equal(await board.getAttribute('data-rows'),'0')
  await click(board,'List')
  assert.equal(await board.getByRole('listitem').count(),16)
  await click(board,'Next area page')
  assert.equal(await board.getByRole('listitem').count(),16)
  assert.ok(+(await board.getAttribute('data-bytes'))<=12288)
})
