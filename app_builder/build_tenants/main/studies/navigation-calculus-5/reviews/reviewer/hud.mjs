// Reviewer probe: personal HUD composition cases. Read-only against the frozen offline page.
import {chromium} from 'playwright'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {resolve,dirname} from 'node:path'
const here=dirname(fileURLToPath(import.meta.url))
const url=pathToFileURL(resolve(here,'../dist/multiverse-lab/navigation-calculus-5/index.html')).href
const KEY='multiverse.navigation.study5.hud'
const browser=await chromium.launch()
const log=(name,value)=>console.log(name+' :: '+(typeof value==='string'?value:JSON.stringify(value)))
async function scenario(name,run,size={width:1440,height:900}){
  const ctx=await browser.newContext({offline:true,viewport:size})
  const p=await ctx.newPage()
  p.setDefaultTimeout(4000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('data:'))errors.push('request '+r.url())})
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
    follow:async text=>{await p.locator('.relation,.machineRoutes button').filter({hasText:text}).first().click();await settled()},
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
  // A: pin after following a guarded route (visit carries via.edge), compare card with inspector at pin time.
  await scenario('A via-pin',async t=>{
    const {p}=t
    await t.find('payable')
    await t.field('As of UTC','970')
    await t.field('Settlement case','later')
    await t.follow('Eligible price')
    log('A h1',await t.h1())
    const live=await t.norm(p.getByTestId('settlement').locator('.reading'))
    await t.click('Pin observation')
    log('A alive',await t.alive())
    log('A inspector reading',live)
    log('A card',await t.norm(t.cards().first()))
    log('A stored pin',(await t.store()).pins[0])
    // change the trial; frozen card must stay, inspector moves
    await t.click('Back')
    await t.field('Settlement case','original')
    log('A card after trial change',await t.norm(t.cards().first()))
    const cam=await t.camera()
    await t.cards().first().getByRole('button',{name:/Visit place/}).click();await t.settled()
    log('A visit h1',await t.h1())
    log('A visit inspector',await t.norm(p.getByTestId('settlement').locator('.reading')))
    log('A visit case control present',await p.getByLabel('Settlement case').count())
    log('A toast',await t.norm(p.locator('[role=status]').last()))
    await t.click('Back')
    log('A back camera equal',(await t.camera())===cam)
    log('A back case',await p.getByLabel('Settlement case').inputValue())
    // second guarded route through the meter
    await t.find('terminal')
    await t.field('Overlay','Evidence')
    await t.follow('Power cost')
    await t.follow('Reading input')
    await t.follow('Reading R7')
    await t.field('Knowledge time','420')
    const meter=await t.norm(p.getByTestId('meter').locator('.reading'))
    const answer=await t.norm(p.locator('.answer'))
    await t.click('Pin observation')
    log('A2 alive',await t.alive())
    log('A2 inspector reading',meter)
    log('A2 inspector answer',answer)
    log('A2 card',await t.norm(t.cards().first()))
    await t.cards().first().locator('summary').click()
    log('A2 card details',await t.norm(t.cards().first().locator('details')))
    await p.reload();await t.settled()
    log('A reload cards',await t.cards().count())
    log('A reload notice',await p.locator('[data-instrument=pins] .hBody > small').allInnerTexts())
  })
  // B: pin on the inspection canvas (reading depends on the captured mirror), recovery trace and list view.
  await scenario('B inspect-pin',async t=>{
    const {p}=t
    await t.find('regional')
    await t.site('R7 · audit').click()
    await t.field('Overlay','Evidence')
    await p.locator('button[data-focus=inspect]').click();await t.settled()
    log('B h1',await t.h1())
    const answer=await p.locator('.answer').count()?await t.norm(p.locator('.answer')):'(no answer)'
    await t.click('Pin observation')
    log('B alive',await t.alive())
    log('B inspector answer',answer)
    if(await t.alive()){
      log('B card',await t.norm(t.cards().first()))
      await t.cards().first().getByRole('button',{name:/Visit place/}).click();await t.settled()
      log('B visit h1',await t.h1())
      log('B visit mirror shown',await p.locator('.reflection').count())
    }
    log('B stored pins',(await t.store())?.pins?.length)
    await p.reload();await t.settled()
    log('B reload alive',await t.alive())
    log('B reload cards',await t.cards().count())
    // recovery trace in list view
    await t.click('Return to overview')
    await t.click('Run project recovery')
    await t.field('Model library','missing')
    await t.click('List')
    const reading=await t.norm(p.getByTestId('recovery').locator('.reading'))
    await t.click('Pin observation')
    log('B2 alive',await t.alive())
    log('B2 inspector',reading)
    log('B2 view after pin',await p.locator('.board').getAttribute('data-renderer'))
    log('B2 card count in list',await t.cards().count())
    if(await t.cards().count())log('B2 card',await t.norm(t.cards().first()))
    await t.field('Model library','original')
    if(await t.cards().count())log('B2 card after trial change',await t.norm(t.cards().first()))
  })
  // C: alias placements of one subject, layout travel across renderer, world and reload.
  await scenario('C alias+layout',async t=>{
    const {p}=t
    await t.find('regional')
    await t.field('Overlay','Evidence')
    await t.site('R7 · audit').click()
    await t.field('Knowledge time','420')
    await t.click('Pin observation')
    await t.site('R7 · terminal').click()
    await t.field('Knowledge time','300')
    await t.click('Pin observation')
    const texts=async()=>Promise.all((await t.cards().all()).map(c=>t.norm(c)))
    const first=await texts()
    log('C cards',first)
    for(const c of await t.cards().all())await c.locator('summary').click()
    log('C details',await Promise.all((await t.cards().all()).map(c=>t.norm(c.locator('details')))))
    for(const c of await t.cards().all())await c.locator('summary').click()
    // same snapshot twice must not duplicate
    await t.click('Pin observation')
    log('C count after duplicate pin',await t.cards().count())
    // move by keyboard settings to float bottom right, large
    const pane=p.locator('[data-instrument=pins]')
    await pane.getByRole('button',{name:'Position Observations'}).click()
    await t.field('Observations position','Float')
    await t.field('Observations corner','Bottom right')
    await t.field('Observations size','352,375')
    await t.click('Done')
    const box=async()=>{const b=await pane.boundingBox();return b&&[b.x,b.y,b.width,b.height].map(Math.round).join(',')}
    const placed=await box()
    log('C box',placed)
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
    // visit an alias pin from the overview after reload: must land on the pinned placement, not its twin
    await t.cards().last().getByRole('button',{name:/Visit place/}).click();await t.settled()
    log('C visit last',{selected:await p.locator('.sky button.selected').getAttribute('data-pick'),overlay:await p.getByLabel('Overlay',{exact:true}).inputValue(),time:await p.getByLabel('Knowledge time').inputValue(),same:JSON.stringify(await texts())===JSON.stringify(first)})
    await t.cards().first().getByRole('button',{name:/Visit place/}).click();await t.settled()
    log('C visit first',{selected:await p.locator('.sky button.selected').getAttribute('data-pick'),time:await p.getByLabel('Knowledge time').inputValue()})
    await t.click('Back');await t.click('Back')
    log('C back twice h1',await t.h1())
    // remove one, reload, must not come back
    await t.cards().last().getByRole('button',{name:/Remove observation/}).click()
    await p.reload();await t.settled()
    log('C after remove+reload',await texts())
  })
  // D: minimap choices between the HUD, a named view and reload; reset keeps pins.
  await scenario('D minimap',async t=>{
    const {p}=t
    const mini=async()=>({store:(await t.store())?.current?.mini,scope:(await t.store())?.current?.scope,plot:await p.locator('.miniPlot').count(),pane:await p.locator('[data-instrument=mini]').count()})
    await t.find('terminal')
    await t.click('Pin observation')
    await t.click('Personal HUD')
    await t.click('Show Minimap')
    log('D open',await mini())
    const cam=await t.camera()
    await p.locator('.miniPlot').press('ArrowRight');await t.settled()
    log('D minimap key moved camera',(await t.camera())!==cam)
    log('D selection after minimap move',await p.locator('.sky button.selected').count())
    await t.click('Hide Minimap')
    log('D hidden',await mini())
    await p.reload();await t.settled()
    log('D hidden reload',await mini())
    await t.click('Personal HUD')
    await p.getByLabel('HUD layout name').fill('Watch')
    await t.click('Save layout')
    await t.click('Reset HUD')
    await t.click('Done')
    log('D reset',{...(await mini()),pins:(await t.store()).pins.length,layouts:(await t.store()).layouts.length,panes:await p.locator('.hPane').count()})
    await t.click('Personal HUD')
    await t.click('Recall layout Watch')
    log('D recall',{...(await mini()),panes:await p.locator('.hPane').count(),cards:await t.cards().count()})
  })
  // E: damaged store and foreign pin handling; narrow window tray.
  await scenario('E storage',async t=>{
    const {p}=t
    await t.find('regional')
    await t.click('Pin observation')
    await t.click('Personal HUD')
    await p.getByLabel('HUD layout name').fill('Keep')
    await t.click('Save layout')
    await t.click('Done')
    const good=await t.store()
    // one pin pointing at a placement that does not exist
    await p.evaluate(([k,g])=>{g.pins.push({...g.pins[0],pick:'nowhere'});localStorage.setItem(k,JSON.stringify(g))},[KEY,good])
    await p.reload();await t.settled()
    log('E bad pin alive',await t.alive())
    await t.click('Personal HUD')
    log('E bad pin dialog',await t.norm(p.locator('.hSettings')))
    await t.click('Done')
    log('E store untouched before change',JSON.stringify(await t.store()).includes('nowhere'))
    // an injected pin carrying a different trial must not alter the active trial on visit
    await p.evaluate(([k,g])=>{localStorage.setItem(k,JSON.stringify(g))},[KEY,good])
    await p.reload();await t.settled()
    await t.find('regional')
    await t.site('R7 · audit').click()
    const before=await p.getByLabel('Knowledge time').inputValue()
    await t.field('Knowledge time','420')
    await t.click('Pin observation')
    await t.field('Knowledge time',before)
    await t.click('Return to overview')
    await t.cards().first().getByRole('button',{name:/Visit place/}).click();await t.settled()
    log('E visit keeps trial',{time:await p.getByLabel('Knowledge time').inputValue(),expected:before})
    await p.setViewportSize({width:820,height:700})
    await p.waitForTimeout(200)
    log('E narrow',{tray:await p.locator('.hTray .hPane').count(),zone:await p.locator('.hZone .hPane').count(),overflow:await p.evaluate(()=>document.body.scrollWidth>innerWidth)})
    await p.setViewportSize({width:1440,height:900})
    await p.waitForTimeout(200)
    log('E wide again',{tray:await p.locator('.hTray .hPane').count(),zone:await p.locator('.hZone .hPane').count()})
  })
}finally{await browser.close()}
