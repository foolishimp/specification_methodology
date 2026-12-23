// T-006 · Exercise the real Projects toolbar, native dialog and route controls offline.
import assert from 'node:assert/strict'
import {after,before,test} from 'node:test'
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import recovery from '../../../examples/project-recovery/project.json' with {type:'json'}
import {pin,stamp} from '../code/projects/model.ts'

const entry=new URL('../dist/index.html',import.meta.url).href
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>{await browser?.close()})
const button=(root,name)=>root.getByRole('button',{name,exact:typeof name==='string'})
const enter=(root,name)=>button(root,name).press('Enter')
const dialog=p=>p.getByRole('dialog',{name:'Play and replay'})
const slider=d=>d.getByRole('slider',{name:'Seek step'})
const inspector=p=>p.getByRole('region',{name:'Inspector'})

async function session(t,width=1280,colorScheme='light'){
  const context=await browser.newContext({offline:true,serviceWorkers:'block',reducedMotion:'reduce',
    colorScheme,viewport:{width,height:780},hasTouch:width<500})
  const errors=[]
  context.on('weberror',e=>errors.push(e.error().message))
  context.on('request',r=>{if(r.method()!=='GET'||r.url().split('#')[0]!==entry)errors.push(r.url())})
  const p=await context.newPage()
  p.setDefaultTimeout(4500)
  t.after(async()=>{await context.close();assert.deepEqual(errors,[])})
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
async function fit(root){
  assert.ok(await root.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1))
}
async function selected(d,n,name){
  assert.equal(await slider(d).inputValue(),String(n))
  const current=d.getByRole('list',{name:'Route steps'}).locator('[aria-current=step]')
  assert.match(await current.innerText(),new RegExp(name))
  assert.ok(await d.getByRole('heading',{name,exact:true}).isVisible())
}
async function upload(p,data){
  const picker=p.waitForEvent('filechooser')
  await enter(p,'Import JSON')
  await (await picker).setFiles({name:'local.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
}

for(const [width,theme] of [[1280,'light'],[320,'dark']]){
  test('Read the current step, pause for sources and seek to a closed disclosure at '+width+'px',async t=>{
    const p=await session(t,width,theme)
    await enter(p,'Start The build chain')
    await enter(p,'Play')
    const d=dialog(p)
    const stop=d.getByRole('region',{name:'Current step'})
    const sources=stop.locator('details')
    assert.match(await stop.innerText(),/observed/i)
    assert.match(await stop.innerText(),/Who decides what happens/)
    assert.equal(await sources.getAttribute('open'),null)
    await p.evaluate(()=>{
      const set=window.setTimeout
      window.setTimeout=(fn,ms,...args)=>{
        if(ms!==1800)return set(fn,ms,...args)
        window.advance=fn
        return -1
      }
    })
    await enter(d,'Play')
    await sources.locator('summary').press('Enter')
    assert.ok(await button(d,'Play').isVisible())
    await p.evaluate(()=>window.advance())
    await selected(d,1,'The effect boundary')
    assert.match(await sources.innerText(),/stdo:\/\/releases\/v3\.3\.5\/standards\/UX\.md/)
    assert.equal(await sources.locator('a').count(),0)
    await fit(sources)
    await slider(d).press('End')
    await selected(d,9,'Can replay change a saved project?')
    assert.equal(await sources.getAttribute('open'),null)
    assert.match(await stop.innerText(),/derived/i)
    assert.match(await stop.innerText(),/No write occurred on the tested Play route/)
    await sources.locator('summary').press('Space')
    await enter(d,/Step 4\b.*UX routes/i)
    assert.equal(await sources.getAttribute('open'),null)
    assert.ok(await d.getByRole('heading',{name:'UX routes'}).evaluate(el=>el===document.activeElement))
    await enter(d,'Close')
    assert.deepEqual(await p.evaluate(()=>window.writes),[])
  })

  test('Follow a different route, switch between endings and resume the project at '+width+'px',async t=>{
    const p=await session(t,width,theme)
    await enter(p,'Start Project recovery')
    const before=await inspector(p).innerText()
    assert.match(before,/Missing evidence/)
    await fit(p.locator('.pv-route'))
    await enter(p,'Play')
    const d=dialog(p)
    await d.waitFor()
    assert.ok(await button(d,'Play').evaluate(el=>el===document.activeElement))
    await enter(d,'Next step')
    await selected(d,2,'Moving a project')
    await enter(d,'Previous step')
    assert.equal(await slider(d).inputValue(),'1')
    if(width<500){
      await button(d,'Steps').tap()
      assert.ok(await d.locator('[aria-current=step]').evaluate(el=>el===document.activeElement))
    }
    await enter(d,/Step 5\b.*Project file only/i)
    await selected(d,5,'Project file only')
    await enter(d,/preserves.*The saved place/i)
    await selected(d,6,'The saved place')
    assert.equal(await button(d,'Branch').getAttribute('aria-pressed'),'true')
    const difference=d.getByRole('region',{name:'Compare routes'})
    assert.match(await difference.innerText(),/First difference at step 6/)
    assert.ok((await difference.boundingBox()).y<(await d.getByRole('region',{name:'Route choices'}).boundingBox()).y)
    await enter(d,/proposal.*A shortcut for Back/i)
    await selected(d,7,'A shortcut for Back')
    await fit(d)
    const {violations,incomplete}=await new AxeBuilder({page:p}).include('dialog[open]')
      .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
    t.diagnostic(theme+' playback · '+incomplete.length+' inconclusive')
    assert.deepEqual(violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])]),[])
    await enter(d,'Original')
    await selected(d,7,'Missing evidence')
    await enter(d,'Branch')
    await selected(d,7,'A shortcut for Back')
    await enter(d,'Restart')
    assert.equal(await slider(d).inputValue(),'1')
    await slider(d).press('End')
    await selected(d,7,'A shortcut for Back')
    await p.keyboard.press('Control+s')
    await p.keyboard.press('Escape')
    assert.equal(await d.isVisible(),false)
    assert.ok(await button(p,'Play').evaluate(el=>el===document.activeElement))
    assert.equal(await inspector(p).innerText(),before)
    await enter(p,'Play')
    assert.equal(await button(d,'Branch').count(),0)
    await enter(d,'Close')
    await enter(p,'Back')
    assert.match(await inspector(p).innerText(),/Open the project/)
    assert.deepEqual(await p.evaluate(()=>window.writes),[])
  })
}

test('Only a live tick advances playback. Pause, seek, visibility and close cancel it',async t=>{
  const p=await session(t)
  await enter(p,'Start Project recovery')
  await enter(p,'Play')
  const d=dialog(p)
  // Deliver even a cancelled callback, as if it were already queued.
  await p.evaluate(()=>{
    const schedule=window.setTimeout, cancel=window.clearTimeout
    window.ticks=[]
    window.setTimeout=(fn,ms,...args)=>{
      if(ms!==1800)return schedule(fn,ms,...args)
      return -window.ticks.push({fn,cancelled:false})
    }
    window.clearTimeout=id=>{
      if(id<0)window.ticks[-id-1].cancelled=true
      else cancel(id)
    }
  })
  const tick=i=>p.evaluate(index=>window.ticks[index].fn(),i)
  await enter(d,'Play')
  await enter(d,'Pause')
  await enter(d,'Play')
  await tick(0)
  assert.equal(await slider(d).inputValue(),'1')
  await tick(1)
  await button(d,/Step 2\b.*Moving a project/i).and(d.locator('[aria-current=step]')).waitFor()
  await slider(d).press('ArrowRight')
  await tick(2)
  await selected(d,3,'Find my evidence')
  await enter(d,'Play')
  await p.evaluate(()=>{
    Object.defineProperty(document,'hidden',{value:true,configurable:true})
    document.dispatchEvent(new Event('visibilitychange'))
    delete document.hidden
  })
  await button(d,'Play').waitFor()
  await tick(3)
  await selected(d,3,'Find my evidence')
  await enter(d,'Play')
  await enter(d,'Close')
  await enter(p,'Play')
  await enter(d,'Play')
  await tick(4)
  assert.equal(await slider(d).inputValue(),'1')
  await enter(d,'Pause')
  assert.ok(await p.evaluate(()=>[0,2,3,4,5].every(i=>window.ticks[i].cancelled)))
  await enter(d,/Step 5\b.*Project file only/i)
  await enter(d,/preserves.*The saved place/i)
  await enter(d,'Play')
  await enter(d,'Original')
  await tick(6)
  assert.ok(await p.evaluate(()=>window.ticks[6].cancelled))
  assert.equal(await slider(d).inputValue(),'1')
  assert.ok(await button(d,'Play').isVisible())
  assert.deepEqual(await p.evaluate(()=>window.writes),[])
})

test('A project with missing sources never borrows the bundled titles or offers a working choice',async t=>{
  const p=await session(t)
  await upload(p,recovery)
  await enter(p,'Open '+recovery.name+' · '+recovery.id)
  await enter(p,'Play')
  const d=dialog(p)
  await slider(d).press('End')
  assert.match(await d.innerText(),/recovery · Rev 1 is unavailable/)
  assert.doesNotMatch(await d.innerText(),/Moving a project|Missing evidence/)
  assert.equal(await d.locator('details').count(),0)
  assert.equal(await d.getByRole('region',{name:'Route choices'}).locator('button:enabled').count(),0)
  await enter(d,'Close')
  assert.match(await inspector(p).innerText(),/Location unavailable/)
  assert.equal(await p.evaluate(()=>window.writes.length),1)
})

test('A one-step route still offers a model. Long titles and repeated stops stay distinct',async t=>{
  const p=await session(t,360)
  const model={format:'multiverse.model/1',id:'m',revision:'1',title:'Model'.repeat(30),
    owner:'Tester',summary:'One item',items:[{id:'same',title:'Unbroken'.repeat(24),kind:'Test',
      summary:'An item',basis:'observed',evidence:[]}],links:[]}
  await upload(p,model)
  await p.getByRole('heading',{name:model.title,exact:true}).waitFor()
  const start={active:null,selection:null,x:0,y:0,zoom:1,layer:'list',scrollY:0,query:'',focus:'location'}
  const item={...start,active:pin(model),selection:{...pin(model),item:'same'}}
  const project={format:'multiverse.project/1',id:'once',name:'Only',members:[{...pin(model),stamp:stamp(model)}],
    kept:[],trail:[],view:start}
  await upload(p,project)
  await enter(p,'Open Only · once')
  await fit(p.locator('.pv-route'))
  await enter(p,'Play')
  const d=dialog(p)
  assert.ok(await button(d,'Play').isDisabled())
  await enter(d,/Open model.*ModelModel/i)
  await selected(d,2,model.title)
  await fit(d)
  await enter(d,'Close')
  await enter(p,'Projects')
  await upload(p,{...project,id:'again',view:item,trail:[start,item,{...item,query:'Find it again'}]})
  await enter(p,'Open Only · again')
  await fit(p.locator('.pv-route'))
  await enter(p,'Play')
  await enter(d,/Step 3\b.*Find it again/i)
  await selected(d,3,model.items[0].title)
  await fit(d)
  await enter(d,'Next step')
  await selected(d,4,model.items[0].title)
  assert.equal(await p.evaluate(()=>window.writes.length),3)
})
