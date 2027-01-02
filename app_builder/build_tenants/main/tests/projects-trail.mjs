// T-003 · REQ-UX-001/004. Exercise the real dialog, focus interpreter and local records.
import assert from 'node:assert/strict'
import {after,before,test} from 'node:test'
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import {examples} from '../code/projects/examples.ts'
import {pin,stamp} from '../code/projects/model.ts'

const entry=new URL('../dist/index.html',import.meta.url).href
const method=pin(examples[0]), builder=pin(examples[1])
const overview={active:null,selection:null,layer:'list',focus:'list',query:'',scrollY:0,x:0,y:0,zoom:1}
const list={...overview,active:method,selection:{...method,item:'work-authority'},focus:'keep',scrollY:72}
const map={...list,layer:'map',x:48,y:-48,zoom:1.25,focus:'canvas',scrollY:0}
const project={
  format:'multiverse.project/1',id:'walk',name:'Repeated visits',
  members:examples.map(m=>({...pin(m),stamp:stamp(m)})),kept:[{...method,item:'intake'}],
  trail:[overview,list,map,{...map,focus:'search',query:'Authority to start'}],
  view:{...overview,active:builder,selection:{...builder,item:'probe'},focus:'evidence'}
}
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>{await browser?.close()})
const enter=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'}).press('Enter')
const here=p=>p.evaluate(()=>document.activeElement.dataset.place)
const dialog=p=>p.getByRole('dialog',{name:'Your trail'})

async function open(t,width=1280,colorScheme='light',record=project){
  const context=await browser.newContext({offline:true,serviceWorkers:'block',reducedMotion:'reduce',
    colorScheme,viewport:{width,height:720},hasTouch:width<500})
  const errors=[]
  t.after(async()=>{await context.close();assert.deepEqual(errors,[])})
  context.on('weberror',e=>errors.push(e.error().message))
  context.on('request',r=>{if(r.method()!=='GET'||r.url().split('#')[0]!==entry)errors.push(r.url())})
  context.setDefaultTimeout(4500)
  const p=await context.newPage()
  await p.goto(entry+'#projects')
  const picker=p.waitForEvent('filechooser')
  await enter(p,'Import JSON')
  await (await picker).setFiles({name:'visits.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(record))})
  const name='Open '+record.name+' · '+record.id
  await p.getByRole('button',{name}).waitFor()
  await p.evaluate(()=>{
    window.writes=[]
    for(const operation of ['setItem','removeItem','clear']){
      const fn=Storage.prototype[operation]
      Storage.prototype[operation]=function(...args){
        window.writes.push(operation)
        return fn.apply(this,args)
      }
    }
  })
  await enter(p,name)
  assert.equal(await here(p),'evidence')
  await enter(p,'Show trail')
  await dialog(p).waitFor()
  return p
}

for(const [width,theme] of [[1280,'light'],[360,'dark']]){
  test('Retrace a repeated visit with Tab and Enter, then continue with Back at '+width+'px',async t=>{
    const p=await open(t,width,theme)
    const panel=dialog(p)
    const visits=panel.getByRole('button',{name:/Authority to start/})
    assert.equal(await visits.count(),3)
    assert.match(await panel.locator('[aria-current=location]').innerText(),/Recorded checks/)
    assert.match(await visits.nth(0).innerText(),/1 step back/)
    assert.match(await visits.nth(1).innerText(),/2 steps back/)
    assert.match(await visits.nth(2).innerText(),/3 steps back/)
    assert.equal(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth&&document.documentElement.scrollWidth<=innerWidth),true)
    const {violations,incomplete}=await new AxeBuilder({page:p}).include('dialog[open]')
      .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
    t.diagnostic(theme+' trail · '+incomplete.length+' inconclusive')
    assert.deepEqual(violations.map(v=>[v.id,v.nodes.map(n=>n.failureSummary)]),[])
    await p.keyboard.press('Escape')
    assert.equal(await here(p),'evidence')
    await enter(p,'Show trail')
    for(let i=0;i<2;i++){
      await p.keyboard.press('Tab')
      assert.equal(await visits.nth(i).evaluate(el=>el===document.activeElement),true)
    }
    await p.keyboard.press('Enter')
    assert.equal(await panel.isVisible(),false)
    assert.equal(await here(p),'canvas')
    assert.equal(await p.locator('#project-map').evaluate(el=>el.style.backgroundPosition),'48px -48px')
    assert.equal(await p.locator('.pv-zoom span').innerText(),'125%')
    assert.equal(await p.getByRole('searchbox').inputValue(),'')
    assert.match(await p.getByRole('button',{name:'Show trail'}).innerText(),/2/)
    await enter(p,'Back')
    assert.equal(await here(p),'keep')
    assert.equal(await p.locator('#project-list').evaluate(el=>el.scrollTop),72)
    await enter(p,'Back')
    assert.equal(await here(p),'list')
    assert.ok(await p.getByRole('button',{name:'Back',exact:true}).isDisabled())
    await enter(p,'Show trail')
    assert.equal(await panel.getByRole('button').count(),1) // Close only
    assert.match(await panel.innerText(),/Project overview/)
    assert.deepEqual(await p.evaluate(()=>window.writes),[])
  })
}

test('Selecting the latest visit restores its search and leaves the earlier occurrence available',async t=>{
  const p=await open(t)
  await dialog(p).getByRole('button',{name:/1 step back/}).click()
  assert.equal(await here(p),'search')
  assert.equal(await p.getByRole('searchbox').inputValue(),'Authority to start')
  await enter(p,'Show trail')
  assert.equal(await dialog(p).getByRole('button',{name:/Authority to start/}).count(),2)
  assert.deepEqual(await p.evaluate(()=>window.writes),[])
})

test('Conflicting source shows the pinned identity without disclosing replacement content',async t=>{
  const record=structuredClone(project)
  record.members[0].stamp=stamp({...examples[0],title:'Original source'})
  record.trail=[overview,list]
  const p=await open(t,390,'light',record)
  const panel=dialog(p)
  assert.doesNotMatch(await panel.innerText(),/Authority to start|STDO Method/)
  const blocked=panel.getByRole('button',{name:/work-authority/})
  assert.match(await blocked.innerText(),/stdo-method · Rev 1/)
  await blocked.tap()
  assert.equal(await here(p),'location')
  assert.equal(await p.locator(':focus').innerText(),'Location unavailable')
  assert.deepEqual(await p.evaluate(()=>window.writes),[])
})
