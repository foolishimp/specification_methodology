// Reviewer probe 2: alias pins, layout travel, recovery pin in list view, named view against HUD minimap.
import {chromium} from 'playwright'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {resolve,dirname} from 'node:path'
const here=dirname(fileURLToPath(import.meta.url))
const url=pathToFileURL(resolve(here,'../dist/multiverse-lab/navigation-calculus-5/index.html')).href
const KEY='multiverse.navigation.study5.hud'
const browser=await chromium.launch()
const log=(name,value)=>console.log(name+' :: '+(typeof value==='string'?value:JSON.stringify(value)))
async function scenario(name,run){
  const ctx=await browser.newContext({offline:true,viewport:{width:1440,height:900}})
  const p=await ctx.newPage()
  p.setDefaultTimeout(4000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const settled=()=>p.waitForFunction(()=>!document.querySelector('.sky[data-moving="yes"]'))
  const btn=n=>(n==='Back'?p.locator('nav'):p).getByRole('button',{name:n,exact:true})
  const t={p,settled,
    click:async n=>{await btn(n).click();await settled()},
    field:(n,v)=>p.getByRole('combobox',{name:n,exact:true}).selectOption(v),
    find:async id=>{
      await p.locator('button.search').click()
      await p.getByRole('searchbox').fill(id)
      await p.locator('.results button').filter({has:p.locator('small').filter({hasText:id+' ·'})}).first().click();await settled()
    },
    site:n=>p.locator('.sky').getByRole('button',{name:n,exact:true}),
    norm:async l=>(await l.innerText()).replace(/\s+/g,' ').trim(),
    store:()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY),
    camera:()=>p.locator('.sky').getAttribute('data-camera'),
    cards:()=>p.locator('[data-instrument=pins] .hReading'),
    alive:()=>p.evaluate(()=>document.getElementById('app').childElementCount),
    h1:()=>p.locator('h1').innerText()
  }
  try{
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready)
    await t.field('Camera motion','Instant')
    await run(t)
  }catch(e){log(name+' ERROR',e.message.split('\n').slice(0,3).join(' | '))}
  log(name+' pageErrors',errors)
  await ctx.close()
}
try{
  await scenario('B2 recovery list pin',async t=>{
    const {p}=t
    await t.find('mv')
    await t.click('Run project recovery')
    await t.field('Model library','missing')
    await t.click('List')
    const reading=await t.norm(p.getByTestId('recovery').locator('.reading'))
    await t.click('Pin observation')
    log('B2 alive',await t.alive())
    log('B2 inspector',reading)
    log('B2 view after pin',await p.locator('.board').getAttribute('data-renderer'))
    log('B2 pane count in list',await p.locator('.hPane').count())
    log('B2 card',await t.cards().count()?await t.norm(t.cards().first()):'(none visible)')
    await t.field('Model library','original')
    log('B2 card after trial change',await t.cards().count()?await t.norm(t.cards().first()):'(none visible)')
    log('B2 live after trial change',await t.norm(p.getByTestId('recovery').locator('.reading')))
    await t.cards().first().getByRole('button',{name:/Visit place/}).click();await t.settled()
    log('B2 visit',{renderer:await p.locator('.board').getAttribute('data-renderer'),h1:await t.h1(),library:await p.getByLabel('Model library').inputValue()})
    await t.click('Back')
    log('B2 back',{renderer:await p.locator('.board').getAttribute('data-renderer'),h1:await t.h1()})
  })
  await scenario('C alias+layout',async t=>{
    const {p}=t
    const pane=p.locator('[data-instrument=pins]')
    await t.find('regional')
    await t.field('Overlay','Evidence')
    await t.site('R7 · audit').click()
    await t.field('Knowledge time','420')
    await t.click('Pin observation')
    const covered=await t.site('R7 · terminal').click({trial:true,timeout:1500}).then(()=>false,()=>true)
    log('C twin placement covered by opened pane',covered)
    // move the instrument out of the way by its keyboard-operable settings
    await pane.getByRole('button',{name:'Position Observations'}).click()
    await t.field('Observations position','Float')
    await t.field('Observations corner','Bottom right')
    await t.field('Observations size','352,375')
    await t.click('Done')
    const still=await t.site('R7 · terminal').click({trial:true,timeout:1500}).then(()=>false,()=>true)
    log('C twin still covered after move',still)
    if(still){await t.click('Collapse Observations')}
    await t.site('R7 · terminal').click()
    await t.field('Knowledge time','300')
    await t.click('Pin observation')
    const texts=async()=>Promise.all((await t.cards().all()).map(c=>t.norm(c)))
    const first=await texts()
    log('C cards',first)
    for(const c of await t.cards().all())await c.locator('summary').click()
    log('C details',await Promise.all((await t.cards().all()).map(c=>t.norm(c.locator('details')))))
    for(const c of await t.cards().all())await c.locator('summary').click()
    await t.click('Pin observation')
    log('C count after duplicate pin',await t.cards().count())
    const box=async()=>{const b=await pane.boundingBox();return b&&[b.x,b.y,b.width,b.height].map(Math.round).join(',')}
    log('C box',await box())
    const cam=await t.camera()
    for(const drawing of ['Process','Operations','Terrain']){
      await t.click(drawing)
      log('C '+drawing,{box:await box(),same:JSON.stringify(await texts())===JSON.stringify(first),camera:(await t.camera())===cam,time:await p.getByLabel('Knowledge time').inputValue()})
    }
    await t.click('Operations')
    await t.find('payable')
    log('C other world',{box:await box(),same:JSON.stringify(await texts())===JSON.stringify(first)})
    await t.click('List')
    log('C list',{box:await box(),cards:await t.cards().count()})
    await t.click('Map')
    const before=await t.store()
    await p.reload();await t.settled()
    log('C reload',{renderer:await p.locator('.board').getAttribute('data-renderer'),box:await box(),same:JSON.stringify(await texts())===JSON.stringify(first),store:JSON.stringify(await t.store())===JSON.stringify(before),h1:await t.h1()})
    await t.cards().last().getByRole('button',{name:/Visit place/}).click();await t.settled()
    log('C visit last',{selected:await p.locator('.sky button.selected').getAttribute('data-pick'),overlay:await p.getByLabel('Overlay',{exact:true}).inputValue(),time:await p.getByLabel('Knowledge time').inputValue(),same:JSON.stringify(await texts())===JSON.stringify(first)})
    await t.cards().first().getByRole('button',{name:/Visit place/}).click();await t.settled()
    log('C visit first',{selected:await p.locator('.sky button.selected').getAttribute('data-pick'),time:await p.getByLabel('Knowledge time').inputValue()})
    await t.click('Back');await t.click('Back')
    log('C back twice h1',await t.h1())
    // keyboard: reach Visit place by focus and Enter
    const visit=t.cards().first().getByRole('button',{name:/Visit place/})
    await visit.focus();await p.keyboard.press('Enter');await t.settled()
    log('C keyboard visit',{selected:await p.locator('.sky button.selected').getAttribute('data-pick'),focus:await p.evaluate(()=>document.activeElement.tagName+':'+(document.activeElement.textContent||'').slice(0,30))})
    await p.keyboard.press('Alt+ArrowLeft');await t.settled()
    log('C keyboard back',{h1:await t.h1(),focus:await p.evaluate(()=>document.activeElement.tagName+':'+(document.activeElement.getAttribute('aria-label')||document.activeElement.textContent||'').slice(0,30))})
    await t.cards().last().getByRole('button',{name:/Remove observation/}).click()
    await p.reload();await t.settled()
    log('C after remove+reload',await texts())
  })
  await scenario('F named view and HUD minimap',async t=>{
    const {p}=t
    const mini=async()=>({store:(await t.store())?.current?.mini,plot:await p.locator('.miniPlot').count()})
    await t.find('terminal')
    await t.click('Personal HUD')
    await t.click('Show Minimap')
    log('F open',await mini())
    await t.click('My views')
    log('F views dialog',await t.norm(p.locator('dialog')))
  })
}finally{await browser.close()}
