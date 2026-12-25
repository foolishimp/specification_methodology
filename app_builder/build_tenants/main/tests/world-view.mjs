import {after,before,test} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'

const entry=new URL('../dist/index.html',import.meta.url).href
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>{await browser.close()})
async function open(t,width=1280,colorScheme='light'){
  const context=await browser.newContext({viewport:{width,height:800},offline:true,hasTouch:width<500,
    colorScheme,reducedMotion:'reduce',serviceWorkers:'block'})
  const errors=[]
  context.on('weberror',e=>errors.push(e.error().message))
  context.on('request',r=>{if(r.url().split('#')[0]!==entry||r.method()!=='GET')errors.push(r.url())})
  t.after(async()=>{await context.close();assert.deepEqual(errors,[])})
  const p=await context.newPage()
  p.setDefaultTimeout(3200)
  await p.goto(entry+'#world')
  await p.locator('#world-heading').waitFor()
  return p
}
const enter=(p,id)=>p.locator('#world-'+id).press('Enter')
const fill=(p,id,value)=>p.fill('#world-'+id,value)
const pick=(p,id,value)=>p.selectOption('#world-'+id,value)
const scrub=(p,key)=>p.locator('#world-scrub').press(key)
async function sample(p,id){
  await enter(p,'sample')
  await enter(p,'sample-'+id)
}
async function add(p,kind,name,values={},inputs=[]){
  await enter(p,'add')
  await pick(p,'kind',kind)
  await fill(p,'node-name',name)
  await fill(p,'claim','Warehouse costing')
  await fill(p,'source','Rehearsal log')
  await pick(p,'basis','assumed')
  for(const [id,value] of Object.entries(values))await fill(p,id,value)
  for(const [i,id] of inputs.entries())await pick(p,'input-'+i,id)
  await enter(p,'apply')
  return p.locator('[data-wb-card]').last().getAttribute('data-wb-card')
}
test('A blank model supports typed inputs, independent relationships and bounded playback from the keyboard',async t=>{
  const p=await open(t)
  await enter(p,'title')
  await fill(p,'name','Packaging estimate')
  await fill(p,'purpose','Estimate the value of a shipment')
  await enter(p,'apply')
  const quantity=await add(p,'settlement@1/quantity','Boxes',{quantity:'12',unit:'boxes'})
  const price=await add(p,'settlement@1/price','Box rate',{cents:'3.25',unit:'boxes'})
  await enter(p,'link')
  await pick(p,'to',quantity)
  await fill(p,'verb','quoted for')
  await enter(p,'apply')
  assert.match(await p.innerText('#world-inspector'),/quoted for/)
  await enter(p,'algorithms')
  const amount=await add(p,'settlement@1/multiply','Stock cost',{},[quantity,price])
  await p.check('#world-output')
  await enter(p,'simulation')
  await enter(p,'step')
  assert.equal(await p.inputValue('#world-scrub'),'1')
  assert.doesNotMatch(await p.innerText('#world-inspector'),/39\.00/)
  await scrub(p,'End')
  assert.equal(await p.inputValue('#world-scrub'),'3')
  assert.match(await p.innerText('#world-inspector'),/39\.00/)
  await enter(p,'restart')
  assert.equal(await p.inputValue('#world-scrub'),'0')
  await enter(p,'entities')
  await enter(p,'node-'+price)
  await enter(p,'edit')
  await pick(p,'basis','unknown')
  await enter(p,'apply')
  await enter(p,'node-'+amount)
  await enter(p,'simulation')
  await scrub(p,'End')
  assert.match(await p.innerText('#world-inspector'),/unknown|blocked|missing/i)
  assert.doesNotMatch(await p.innerText('#world-inspector'),/39\.00/)
})
test('Sample search, layout and layer changes preserve identity and drag does not change results',async t=>{
  const p=await open(t)
  await sample(p,'settlement')
  await fill(p,'search','price')
  await p.locator('#world-search').press('Enter')
  const selected=await p.locator('#world-inspector').innerText()
  assert.match(selected,/price|quantity|fixing|rate/i)
  await enter(p,'algorithms')
  const n=p.locator('#world-node-amount')
  const box=await n.boundingBox()
  await p.mouse.move(box.x+25,box.y+28)
  await p.mouse.down()
  await p.mouse.move(box.x+75,box.y+35,{steps:6})
  await p.mouse.up()
  assert.ok((await n.boundingBox()).x>box.x+43)
  await enter(p,'fit')
  await enter(p,'simulation')
  await scrub(p,'End')
  assert.match(await p.innerText('#world-inspector'),/4,250|4250/)
  await enter(p,'restart')
  await enter(p,'play')
  await p.waitForFunction(()=>Number(document.querySelector('#world-scrub').value)>0)
  await enter(p,'play')
  const paused=await p.inputValue('#world-scrub')
  await p.waitForTimeout(1100)
  assert.equal(await p.inputValue('#world-scrub'),paused)
})
for(const [width,palette] of [[1280,'light'],[390,'dark'],[320,'light']]){
  test('World canvas accessible controls at '+width+'px in '+palette,async t=>{
    const p=await open(t,width,palette)
    await sample(p,'settlement')
    for(const stage of ['entities','algorithms','simulation','edit']){
      if(stage==='edit'){await enter(p,'entities');await enter(p,'node-quantity')}
      await enter(p,stage)
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
      const a=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
      const findings=a.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])
      assert.deepEqual(findings,[],stage+' '+JSON.stringify(findings))
      if(a.incomplete.length)t.diagnostic(stage+' inconclusive '+a.incomplete.map(v=>v.id+' '+v.nodes.length).join(', '))
    }
  })
}

test('Blank price, invalid days and discarded edits leave the original sample untouched',async t=>{
  const p=await open(t)
  await sample(p,'settlement')
  for(const [id,field,value,reason] of [['price','cents','',/nonnegative/],['due','days','0',/1 to 366/]]){
    await enter(p,'node-'+id)
    await enter(p,'edit')
    assert.match(await p.innerText('.wb-fields'),/claim and source/)
    const before=await p.inputValue('#world-'+field)
    await fill(p,field,value)
    await enter(p,'apply')
    assert.match(await p.innerText('#world-error'),reason)
    await p.keyboard.press('Escape')
    await enter(p,'stay')
    assert.equal(await p.inputValue('#world-'+field),value)
    await p.keyboard.press('Escape')
    await enter(p,'discard')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'world-edit')
    await enter(p,'edit')
    assert.equal(await p.inputValue('#world-'+field),before)
    await p.keyboard.press('Escape')
  }
})

test('World fit uses the visible board before the first resize notification',async t=>{
  const p=await open(t,1440)
  // Delay just the board observation to exercise the initial layout deterministically.
  await p.addInitScript(()=>{
    window.ResizeObserver=class extends ResizeObserver{
      observe(el,...args){if(!el.matches('.wb-frame'))super.observe(el,...args)}
    }
  })
  await p.reload()
  await p.setViewportSize({width:1440,height:900})
  await sample(p,'settlement')
  await p.locator('#world-board').press('Tab')
  const sizes=await p.locator('#world-node-quantity').evaluate(card=>{
    const b=card.closest('#world-board')
    const {width,height}=b.getBoundingClientRect()
    const view=b.querySelector('.wb-lines').viewBox.baseVal
    const zoom=card.getBoundingClientRect().width/card.offsetWidth
    return {width,height,fitWidth:view.width*zoom,fitHeight:view.height*zoom}
  })
  assert.ok(Math.abs(sizes.width-sizes.fitWidth)<1&&Math.abs(sizes.height-sizes.fitHeight)<1,JSON.stringify(sizes))
})

for(const palette of ['light','dark']){
  test('Keyboard zoom and movement keep the focused card in view in '+palette,async t=>{
    const p=await open(t,1440,palette)
    await p.setViewportSize({width:1440,height:900})
    await sample(p,'settlement')
    const board=p.locator('#world-board'),card=p.locator('#world-node-quantity')
    await board.press('Tab')
    const start=await card.boundingBox(),failures=[]
    const inspect=async action=>{
      const state=await card.evaluate(n=>{
        const b=n.closest('#world-board').getBoundingClientRect(),r=n.getBoundingClientRect()
        const margin=Math.min(r.left-b.left,r.top-b.top,b.right-r.right,b.bottom-r.bottom)
        return {active:n.matches(':focus-visible'),margin,width:r.width}
      })
      if(!state.active||state.margin<8*state.width/212)failures.push({action,...state})
      return state
    }
    for(let i=1;i<=4;i++){
      await p.keyboard.press('=')
      const state=await inspect('zoom '+i)
      assert.ok(Math.abs(state.width-start.width*1.2**i)<1)
    }
    await p.keyboard.press('0')
    assert.ok(Math.abs((await card.boundingBox()).width-start.width)<1)
    for(let i=1;i<=7;i++){
      await p.keyboard.press('Shift+ArrowLeft')
      await inspect('move '+i)
    }
    await p.keyboard.press('0')
    const after=await inspect('fit')
    assert.ok(after.width<start.width,'Moving the card extended the model bounds')
    assert.deepEqual(failures,[])
    await board.focus()
    const beforePan=await card.boundingBox()
    await p.keyboard.press('ArrowRight')
    assert.ok(Math.abs((await card.boundingBox()).x-beforePan.x+54)<1)
    await p.keyboard.press('0')
    const bounds=await board.boundingBox()
    const x=bounds.x+bounds.width-12,y=bounds.y+16
    await p.mouse.move(x,y)
    await p.mouse.down()
    await p.mouse.move(x-50,y+15,{steps:4})
    await p.mouse.up()
    assert.ok(Math.abs((await card.boundingBox()).x-beforePan.x+50)<1)
    await enter(p,'fit')
    assert.ok(Math.abs((await card.boundingBox()).x-beforePan.x)<1)
  })
}

test('A user-defined measure and operation use only their own units and fields',async t=>{
  const p=await open(t)
  await enter(p,'title')
  await fill(p,'name','Water use')
  await fill(p,'purpose','How much water filled the two tanks?')
  await enter(p,'apply')
  await enter(p,'first')
  assert.equal(await p.inputValue('#world-kind'),'measure@1/measure')
  assert.equal(await p.inputValue('#world-unit'),'')
  assert.equal(await p.locator('#world-cents,#world-weekends,#world-decision,#world-days').count(),0)
  await p.keyboard.press('Escape')
  const a=await add(p,'measure@1/measure','North tank',{value:'1.25',unit:'L'})
  const b=await add(p,'measure@1/measure','South tank',{value:'3.5',unit:'L'})
  const sum=await add(p,'measure@1/add','Combined water',{},[a,b])
  await p.check('#world-output')
  assert.match(await p.innerText('#world-model-pin'),/measure.*rev(ision)? 1/i)
  await p.locator('#world-definition summary').press('Enter')
  const details=await p.innerText('#world-definition')
  for(const term of ['Constraints','Comparison','Effects'])assert.ok(details.includes(term),term)
  await enter(p,'simulation')
  await scrub(p,'End')
  const inspector=await p.innerText('#world-inspector')
  assert.match(inspector,/4\.75\s*L/)
  assert.doesNotMatch(inspector,/USD|\$|approval|settlement|business day/i)
  await enter(p,'entities')
  await enter(p,'node-'+a)
  await enter(p,'edit')
  await pick(p,'basis','unknown')
  await enter(p,'apply')
  await enter(p,'node-'+sum)
  await enter(p,'simulation')
  await scrub(p,'End')
  const unknown=await p.innerText('#world-inspector')
  assert.match(unknown,/unknown|blocked|missing/i)
  assert.doesNotMatch(unknown,/4\.75\s*L/)
})

test('Same category and name cannot substitute energy for power, and a missing interval stays missing',async t=>{
  const p=await open(t)
  await sample(p,'energy')
  await enter(p,'node-power')
  const name=await p.innerText('#world-detail')
  const reading=await add(p,'energy@1/reading',name,{value:'5',unit:'kWh'})
  await enter(p,'node-energy')
  await enter(p,'edit')
  assert.equal(await p.inputValue('#world-input-0'),'power')
  await pick(p,'input-0',reading)
  assert.match(await p.innerText('#world-error'),/incompatible|kWh|power/i)
  assert.equal(await p.inputValue('#world-input-0'),'power')
  await enter(p,'cancel')
  await enter(p,'simulation')
  await scrub(p,'End')
  assert.match(await p.innerText('#world-inspector'),/15\s*kWh/)
  await enter(p,'entities')
  await enter(p,'node-duration')
  await enter(p,'remove')
  await enter(p,'apply')
  await enter(p,'simulation')
  await scrub(p,'End')
  const text=await p.innerText('#world-inspector')
  assert.match(text,/missing|connect|unknown|blocked/i)
  assert.match(text,/5\s*kW\b/)
  assert.doesNotMatch(text,/15\s*kWh/)
})

for(const [id,input,original,replacement,revised] of [
  ['energy','power',/15\s*kWh/,'4',/12\s*kWh/],
  ['manufacturing','accepted',/60\s*pieces\/h/,'75',/50\s*pieces\/h/]
]){
  test(id+' uses the selected definition for input edits and simulation',async t=>{
    const p=await open(t,1280,'dark')
    await sample(p,id)
    await enter(p,'simulation')
    await scrub(p,'End')
    assert.match(await p.innerText('#world-inspector'),original)
    await enter(p,'entities')
    await enter(p,'node-'+input)
    assert.match(await p.innerText('#world-model-pin'),new RegExp(id,'i'))
    await enter(p,'edit')
    assert.equal(await p.locator('#world-cents,#world-decision,#world-days').count(),0)
    await fill(p,'value',replacement)
    await enter(p,'apply')
    await enter(p,'simulation')
    assert.equal(await p.inputValue('#world-scrub'),'0')
    await scrub(p,'End')
    const revisedTrace=await p.innerText('#world-inspector')
    assert.match(revisedTrace,revised)
    assert.doesNotMatch(revisedTrace,/USD|\$|settlement|payment|approval/i)
  })
}
