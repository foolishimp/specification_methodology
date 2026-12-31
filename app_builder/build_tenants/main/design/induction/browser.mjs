// Existing offline pages, isolated browser storage. No build or writes to the application.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright'
const out=resolve(process.argv[2])
const browser=await chromium.launch({headless:true})
const errors=[]
const button=(p,name)=>p.getByRole('button',{name,exact:true})
const region=(p,name)=>p.getByRole('region',{name,exact:true})
const enter=(p,name)=>button(p,name).press('Enter')
const menu=(p,name)=>p.getByRole('combobox',{name,exact:true})
const heading=(p,name)=>p.getByRole('heading',{name,exact:true}).waitFor()
async function page(url,width=1280){
  const ctx=await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce',offline:true})
  await ctx.route(/^https?:/,route=>{errors.push(route.request().url());return route.abort()})
  const p=await ctx.newPage()
  p.setDefaultTimeout(4000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(new URL('../../dist/'+url,import.meta.url).href)
  return p
}
async function play(width){
  const p=await page('multiverse-lab/project-play/index.html',width)
  const a=region(p,'View A'), b=region(p,'View B')
  await enter(p,'G7 trade')
  await enter(p,'Run simulation')
  await heading(a,'Close decision')
  await enter(a,'P&L received')
  await a.getByText(/No producer is available/).waitFor()
  assert.equal(await button(a,'Follow producer').count(),0)
  await enter(a,'Valuation begins')
  await enter(p,'Split view')
  await menu(b,'Read as').selectOption('controller')
  await menu(b,'New York time').selectOption('1320')
  await enter(a,'Follow producer')
  await heading(a,'Risk result')
  await enter(a,'Back')
  assert.ok(await button(a,'Follow producer').evaluate(el=>document.activeElement===el))
  assert.equal(await button(a,'Valuation begins').getAttribute('aria-pressed'),'true')
  assert.equal(await menu(b,'New York time').inputValue(),'1320')
  assert.equal(await menu(b,'Read as').inputValue(),'controller')
  await enter(a,'P&L received')
  assert.equal(await button(a,'P&L received').getAttribute('aria-pressed'),'true')
  const text=()=>p.locator('body').innerText().then(s=>s.trim().replace(/\s+/g,' '))
  const dialogs=[]
  p.on('dialog',async d=>{dialogs.push(d.message());await d.dismiss()})
  const beforeExit=await text()
  await enter(p,'Projects')
  await heading(p,'Choose a project')
  const picker=await text()
  await enter(p,'The build chain')
  await p.getByRole('searchbox').waitFor()
  await enter(p,'Projects')
  await enter(p,'G7 trade')
  await button(p,'Run simulation').waitFor()
  const onReturn=await text()
  assert.equal(await a.count()+await b.count(),0)
  assert.equal(await button(p,'P&L received').count(),0)
  assert.equal(await p.getByRole('button',{name:/resume|return|restore|back/i}).count(),0)
  assert.deepEqual(dialogs,[])
  await enter(p,'Run simulation')
  await heading(a,'Close decision')
  assert.equal(await b.count(),0)
  assert.notEqual(await button(a,'P&L received').getAttribute('aria-pressed'),'true')
  await p.context().close()
  return {width,noProducer:'P&L received',followed:'Valuation begins',backFocus:'Follow producer',
    peer:{role:'controller',minute:1320},beforeExit,picker,onReturn,dialogs,afterExplicitRun:'View A alone, receipt unselected'}
}
async function upload(p,name,file){
  const next=p.waitForEvent('filechooser')
  await enter(p,name)
  await (await next).setFiles(file)
}
async function harbour(){
  const url='multiverse-lab/world-canvas/index.html'
  const p=await page(url)
  await upload(p,'Open canvas file',out+'/project.json')
  const refusal=await p.getByText(/Cannot open this canvas/).innerText()
  await enter(p,'Harbour Works')
  const download=p.waitForEvent('download')
  await enter(p,'Download project')
  await (await download).saveAs(out+'/control.canvas.json')
  await p.context().close()
  const q=await page(url)
  await upload(q,'Open canvas file',out+'/control.canvas.json')
  await button(q,'Download project').waitFor()
  assert.match(await q.locator('body').innerText(),/Harbour Works/)
  await q.context().close()
  return {refusal,control:'Harbour Works reopened in a fresh context'}
}
try {
  const playResults=[await play(1280),await play(390)]
  writeFileSync(out+'/play.json',JSON.stringify(playResults,null,2)+'\n')
  if(!process.argv.includes('--play-only')){
    const results={projects:await projects(),canvas:await harbour()}
    writeFileSync(out+'/browser.json',JSON.stringify(results,null,2)+'\n')
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}

async function projects(){
  const url='index.html#projects'
  const read=name=>JSON.parse(readFileSync(out+'/'+name+'.json'))
  const models=read('models'), project=read('project')
  const get=id=>models.flatMap(m=>m.items).find(item=>item.id===id)
  const open='Open '+project.name+' · '+project.id
  async function inspect(file){
    const p=await page(url)
    await upload(p,'Import JSON',file)
    await p.getByText('Model revisions imported.',{exact:true}).waitFor()
    await upload(p,'Import JSON',out+'/project.json')
    await enter(p,open)
    await heading(region(p,'Inspector'),get('promise').title)
    return p
  }
  const p=await inspect(out+'/models.json')
  const pane=region(p,'Inspector')
  const path=[]
  async function go(label,id){
    await pane.getByRole('button').filter({hasText:label}).press('Enter')
    await heading(pane,get(id).title)
    await pane.getByText(get(id).summary,{exact:true}).waitFor()
    path.push(id)
  }
  await go('Requires','requirement')
  await go('Formalised locally by','law')
  await go('Input record from witness','witness')
  await enter(p,'Back')
  await go('Input visit from address','address')
  await enter(p,'Back')
  await go('Implemented by','binding')
  await go('Explains the earlier failure','wrong')
  await go('Compare the same receipt','corrected')
  await go('Checks a refusal','binding')
  await go('Checks a valid move','success')
  await go('Change the project','loss')
  await enter(pane,'Evidence · 1')
  await enter(p,'Save')
  await p.getByText('Saved',{exact:true}).waitFor()
  await p.reload()
  await enter(p,open)
  await pane.getByText(get('loss').summary,{exact:true}).waitFor()
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.place),'evidence')
  await enter(p,'Back')
  assert.ok(await pane.getByRole('button').filter({hasText:'Change the project'}).evaluate(el=>el===document.activeElement))
  await go('Change the project','loss')
  await go('Reopen the decision','decision')
  await go('Reopen the decision','loss')
  await go('Still fails on exit','requirement')
  await go('Requires','promise')
  await p.context().close()
  // Omit the exact dependency. A newer revision under the same name cannot substitute.
  const alt=models.map(m=>m.id==='mv.record'?{...m,revision:'mv.return.3'}:m)
  const q=await inspect({name:'changed.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(alt))})
  const target=region(q,'Inspector')
  for(const label of ['Requires','Formalised locally by']){
    await target.getByRole('button').filter({hasText:label}).press('Enter')
  }
  await heading(target,get('law').title)
  const report=await target.innerText()
  assert.match(report,/Conclusion withheld/)
  assert.match(report,/mv\.record · Rev mv\.return\.2 is unavailable/)
  assert.ok(!report.includes(get('law').summary))
  await q.context().close()
  const changed=models.map(m=>m.id==='mv.record'?{...m,summary:'Changed at the same revision'}:m)
  const t=await inspect({name:'conflict.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(changed))})
  const interrupted=region(t,'Inspector')
  for(const label of ['Requires','Formalised locally by']){
    await interrupted.getByRole('button').filter({hasText:label}).press('Enter')
  }
  await heading(interrupted,get('law').title)
  const conflict=await interrupted.innerText()
  assert.match(conflict,/Conclusion withheld/)
  assert.match(conflict,/conflict/i)
  assert.ok(!conflict.includes(get('law').summary))
  await t.context().close()
  return {name:project.name,path,conflict:'Withheld law on changed content at mv.return.2',restored:'loss, evidence focus, Back to source link',
    absent:'Withheld law when offered mv.record at mv.return.3 alone'}
}
