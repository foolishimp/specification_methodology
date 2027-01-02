// T-015. Exercise the actual Projects canvas from both review surfaces.
import assert from 'node:assert/strict'
import {after,before,test} from 'node:test'
import {chromium} from 'playwright'
import {makeReview} from '../code/executive/review.ts'
import packet from '../../../examples/embedding/review.json' with {type:'json'}

const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const enter=(p,name)=>button(p,name).press('Enter')
const focused=async locator=>assert.ok(await locator.evaluate(el=>document.activeElement===el))
const heading=(p,name)=>p.getByRole('heading',{name,exact:true}).first().waitFor()
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>await browser?.close())

async function open(t,embedded,width,record=packet){
  const url=new URL(embedded?'../dist/embed.html':'../dist/index.html#review',import.meta.url).href
  const context=await browser.newContext({offline:true,reducedMotion:'reduce',
    colorScheme:width<500?'dark':'light',viewport:{width,height:820}})
  const errors=[]
  context.on('request',r=>{if(r.method()!=='GET'||r.url().split('#')[0]!==url.split('#')[0])errors.push(r.url())})
  context.on('weberror',e=>errors.push(e.error().message))
  await context.addInitScript(()=>{
    window.writes=[]
    for(const name of ['setItem','clear','removeItem'])Storage.prototype[name]=()=>window.writes.push(name)
    addEventListener('message',e=>{
      if(['ui/update-model-context','ui/message','tools/call'].includes(e.data?.method))window.writes.push(e.data.method)
    })
  })
  const p=await context.newPage()
  p.setDefaultTimeout(5000)
  t.after(async()=>{
    for(const frame of p.frames())assert.deepEqual(await frame.evaluate(()=>window.writes),[])
    await context.close()
    assert.deepEqual(errors,[])
  })
  await p.goto(url)
  const v=embedded?p.frameLocator('iframe'):p
  if(!embedded){
    await heading(p,'Build the next Multiverse')
    await p.getByLabel('Review JSON').setInputFiles({name:'record.json',mimeType:'application/json',
      buffer:Buffer.from(JSON.stringify(record))})
  }
  await heading(v,record.review.brief.title)
  const dialog=v.getByRole('dialog',{name:'Proposal map'})
  const inspector=dialog.getByRole('region',{name:'Inspector'})
  const map=dialog.getByRole('region',{name:'Project map'})
  return {p,v,dialog,inspector,map}
}

async function checkReadOnly(dialog){
  assert.ok(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1&&
    document.documentElement.scrollWidth<=innerWidth+1))
  assert.equal(await button(dialog,/^(Import|Refresh|Keep|Kept|Add|Save|Export|Give feedback)\b/).count(),0)
  await dialog.getByText(/Read only/).first().waitFor()
}

for(const [embedded,width] of [[false,1280],[true,375],[true,1240]]){
  test('A map visit returns to the exact step before feedback · '+width,async t=>{
    const {review}=packet
    const step=review.brief.steps[2]
    const {p,v,dialog,inspector,map}=await open(t,embedded,width)
    await enter(v,'Flow and sources')
    await enter(v,new RegExp(step.title))
    await enter(v,'Open map')
    await heading(inspector,step.title)
    await checkReadOnly(dialog)
    assert.ok(await button(dialog,'Back').isDisabled())
    assert.ok((await inspector.innerText()).includes('informed by'))
    await enter(dialog,'Zoom in')
    await map.press('ArrowRight')
    const position=()=>map.locator('.pv-geometry').evaluate(el=>el.style.transform)
    const viewport=await position()
    assert.match(viewport,/48px/)
    const origin=button(map,/The effect boundary/)
    await origin.press('Enter')
    await heading(inspector,'The effect boundary')
    await checkReadOnly(dialog)
    await enter(inspector,/^Evidence · \d+$/)
    const evidence=inspector.locator('[data-place=evidence]')
    await focused(evidence)
    assert.match(await inspector.innerText(),/standards\/UX\.md · Effect membrane/)
    assert.match(await inspector.innerText(),/stdo-ux · Rev 1/)
    await enter(dialog,'Back')
    await focused(origin)
    assert.equal(await position(),viewport)
    await enter(dialog,'List')
    const link=button(inspector,/informed by.*Pure update/)
    await link.press('Enter')
    await heading(inspector,'Pure update')
    await enter(dialog,'Back')
    await focused(link)
    await heading(inspector,step.title)
    await p.keyboard.press('Escape')
    await focused(button(v,'Open map'))
    await enter(v,'Give feedback')
    const note=v.getByRole('dialog',{name:'Give feedback'})
    await note.getByLabel('Your feedback').fill('Check the evidence for this step.')
    const text=await note.getByLabel('Note for the conversation').inputValue()
    for(const expected of [review.id,step.title,'('+step.id+')'])assert.ok(text.includes(expected))
  })
}

test('A second subject opens its own model and returns to the whole proposal',async t=>{
  const {p,v,dialog,inspector}=await open(t,true,320)
  await p.getByLabel('Review in host').selectOption({label:'Oil and power'})
  await heading(v,'Oil and power')
  await enter(v,'Open map')
  await heading(inspector,'Oil and power')
  await enter(inspector,/Trace a delivery/)
  await enter(inspector,/informed by.*Buyer acceptance/)
  await heading(inspector,'Buyer acceptance')
  await checkReadOnly(dialog)
  await enter(dialog,'Models')
  await heading(inspector,'Project overview')
  await enter(dialog,'Back')
  await heading(inspector,'Buyer acceptance')
  await button(dialog,'Close').click()
  await focused(button(v,'Open map'))
  await enter(v,'Give feedback')
  assert.match(await v.getByLabel('Note for the conversation').inputValue(),/Whole proposal/)
})

test('A descriptive link outside a supplied review stays unavailable, even to a known starter',async t=>{
  const source={model:'archive',revision:'B',item:'card'}
  const brief={id:'reading',revision:'A',title:'Visit the archive',request:'Trace this card',
    interpretation:'Check the catalogue',outcome:'Confirm the origin',proposal:'Check one reference',
    questions:[],checks:[],constraints:[],steps:[{id:'lookup',title:'Find a reference',owner:'Reader',
      kind:'human',action:'Read the card',sources:[source]}]}
  const model={format:'multiverse.model/1',id:'archive',revision:'B',title:'Reading room',
    summary:'Selected holdings',owner:'Archivist',
    items:[{id:'card',title:'Index card',kind:'Source',basis:'observed',summary:'A label',evidence:[]}],
    links:[{from:'card',to:{model:'stdo-ux',revision:'1',item:'effects'},kind:'relation',label:'mentions'}]}
  const review=await makeReview(brief,[model])
  const {v,dialog,inspector,map}=await open(t,false,320,{review,previous:null})
  await enter(v,'Flow and sources')
  await enter(v,'Open map')
  await enter(inspector,/informed by.*Index card/)
  await checkReadOnly(dialog)
  assert.ok(await button(map,/effects/).isDisabled())
  const message=await inspector.innerText()
  assert.match(message,/stdo-ux · Rev 1/)
  assert.match(message,/unavailable|outside this review/i)
  assert.doesNotMatch(message,/The effect boundary|Add the exact revision|Import JSON/)
  await enter(dialog,'Back')
  await heading(inspector,'Find a reference')
})
