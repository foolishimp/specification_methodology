// T-016. Operate the same project file in fresh, disconnected assistant workspaces.
import {after,before,test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {chromium} from 'playwright'
import {exampleProject} from '../../../examples/one-project/example.mjs'
import {selectReview,startHistory} from '../code/executive/history.ts'
import {verifyWorkspace} from '../code/executive/project.ts'
import {makeReview} from '../code/executive/review.ts'

const example=await exampleProject()
const entry=new URL('../dist/embed.html',import.meta.url).href
const frame=p=>p.frameLocator('iframe')
const step=p=>frame(p).getByRole('region',{name:'Step detail'})
const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const press=(p,name)=>button(p,name).press('Enter')
const heading=(p,name)=>p.getByRole('heading',{name,exact:true}).first().waitFor()
const fit=async p=>{
  for(const f of p.frames())assert.ok(await f.evaluate(()=>!innerWidth||document.documentElement.scrollWidth<=innerWidth+1))
}
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>await browser?.close())

async function session(t,width,hash='#project'){
  const p=await browser.newPage({offline:true,reducedMotion:'reduce',colorScheme:width<500?'dark':'light',
    viewport:{width,height:820}})
  const errors=[]
  p.setDefaultTimeout(6000)
  p.on('request',r=>{if(r.method()!=='GET'||r.url().split('#')[0]!==entry)errors.push(r.url())})
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
    window.writes=[]
    for(const method of ['setItem','removeItem','clear'])Storage.prototype[method]=()=>window.writes.push(method)
  })
  t.after(async()=>{
    assert.deepEqual(await p.evaluate(()=>window.writes),[])
    await p.close()
    assert.deepEqual(errors,[])
  })
  await p.goto(entry+hash)
  if(hash)await heading(p,example.name)
  else await p.getByLabel('Review in host').waitFor()
  return p
}
async function download(p){
  const event=p.waitForEvent('download')
  await press(p,'Download project')
  const file=await event
  assert.equal(file.suggestedFilename(),'project.json')
  return verifyWorkspace(JSON.parse(await readFile(await file.path(),'utf8')))
}
async function upload(p,data,name='Open file'){
  const event=p.waitForEvent('filechooser')
  await press(p,name)
  await (await event).setFiles({name:'data.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
}
const pick=(p,id)=>p.getByLabel('Application',{exact:true}).selectOption({value:id})
const edit=async p=>{
  if(!await p.getByLabel('Revision history').isVisible())await press(p,/Host context/)
}
const feedback='Record which revision supplied this item.'
const action='Identify the exact publication, then open the corresponding step.'

for(const width of [1344,320]){
  test('Follow a shared publication, switch applications and resume a draft alongside two alternatives · '+width,async t=>{
    const p=await session(t,width)
    await fit(p)
    // The theme control must not sit behind a truncated select on narrow screens.
    const theme=button(p,'Dark mode')
    await theme.click()
    await theme.click()
    assert.equal(await theme.getAttribute('aria-pressed'),String(width<500))
    assert.deepEqual(await download(p),example)
    await press(p,/World models/)
    await p.locator('summary').filter({has:p.getByText('stdo-ux · Rev 1',{exact:true})}).first().press('Enter')
    await p.locator('summary').filter({has:p.getByText('The effect boundary',{exact:true})}).first().press('Enter')
    await fit(p)
    await button(p,/Review a Multiverse change inside an assistant.*Rev 1/).first().waitFor()
    await press(p,/Keep applications in one project.*Follow a shared source/)
    await step(p).getByText(/Check the exact source revision/).waitFor()
    await theme.click()
    await theme.click()
    await press(frame(p),'Give feedback')
    const d=frame(p).getByRole('dialog',{name:'Give feedback'})
    await d.getByLabel('Your feedback').fill(feedback)
    await press(d,'Share with host')
    await d.getByText(/Shared with host/).waitFor()
    await p.keyboard.press('Escape')
    await edit(p)
    await p.getByLabel('Proposed wording',{exact:true}).fill(action)
    await pick(p,'delivery-review')
    await step(p).getByText(/Set the disputed delivery aside/).waitFor()
    await edit(p)
    await p.getByLabel('Revision history').selectOption({index:1})
    await press(frame(p),'Changes')
    await frame(p).getByText(/Hold the batch while/).first().waitFor()
    await pick(p,'embed-review')
    await frame(p).getByText(/Builder record · In backlog/).waitFor()
    await press(frame(p),'Flow and sources')
    const other=example.applications[1].reviews[0].brief.steps.at(-1)
    await press(frame(p),new RegExp(other.title))
    await pick(p,'one-project')
    await step(p).getByText(/Check the exact source revision/).waitFor()
    await edit(p)
    assert.equal(await p.getByLabel('Proposed wording',{exact:true}).inputValue(),action)
    await fit(p)
    const file=await download(p)
    assert.deepEqual(file.models,example.models)
    const [first,second,oil]=file.applications
    assert.equal(first.step,'inspect')
    assert.deepEqual(first.pending,{expected:first.current,step:'inspect',feedback,action,revision:'2'})
    assert.equal(second.step,other.id)
    assert.deepEqual(oil.reviews,example.applications[2].reviews)
    assert.equal(oil.current,oil.reviews[1].id)
    const fresh=await session(t,width,'')
    await upload(fresh,file)
    await heading(fresh,example.name)
    assert.deepEqual(await download(fresh),file)
    await press(fresh,/Open Keep applications in one project/)
    await edit(fresh)
    await press(fresh,'Create revision')
    await frame(fresh).getByText(action,{exact:true}).first().waitFor()
    await frame(fresh).getByText(/No matching backlog/).waitFor()
    await press(fresh,'Projects')
    await heading(fresh,example.name)
    const edited=await download(fresh)
    assert.deepEqual(edited.applications.slice(1),[second,oil])
    assert.equal(edited.applications[0].reviews[1].brief.steps[1].action,action)
    assert.equal(edited.applications[0].pending,null)
  })
}

test('A blank project only includes chosen models and applications and refuses conflicts without replacement',async t=>{
  const p=await session(t,390,'')
  await press(p,'Projects')
  await press(p,'New project')
  await p.getByLabel('Project name').fill('Tool shed')
  await press(p,'Create project')
  await heading(p,'Tool shed')
  const empty=await download(p)
  assert.deepEqual([empty.models,empty.applications,empty.active],[[],[],null])
  const model={format:'multiverse.model/1',id:'tools',revision:'7',title:'Equipment',owner:'Team',summary:'Stock',
    items:[{id:'saw',title:'Saw',kind:'Count',summary:'Do not disclose this missing count',basis:'derived',
      requires:['inventory'],evidence:[{title:'Sheet',source:'Folio one',detail:'Count missing.'}]}],links:[]}
  await upload(p,[model],'Add models')
  await p.locator('summary').filter({has:p.getByText('tools · Rev 7',{exact:true})}).press('Enter')
  await p.locator('summary').filter({has:p.getByText('Saw',{exact:true})}).press('Enter')
  await p.getByText('Folio one',{exact:true}).waitFor()
  assert.ok(!(await p.locator('body').innerText()).includes(model.items[0].summary))
  await fit(p)
  assert.deepEqual((await download(p)).models,[model])
  await upload(p,{...model,owner:'Other'},'Add models')
  await p.getByRole('alert').waitFor()
  await press(p,/Applications/)
  const b={id:'tools',revision:'initial',title:'Inspect equipment',request:'What needs repair?',interpretation:'Check records.',
    outcome:'List of repairs.',questions:[],checks:[],constraints:[],steps:[],proposal:'Ask the team.'}
  const packet={review:await makeReview(b,[]),previous:null}
  await press(p,'Add application')
  await upload(p,packet,'Choose file')
  await button(p,/Open Inspect equipment/).waitFor()
  await press(p,'Add application')
  await press(p,/Add Oil and power/)
  await button(p,/Open Oil and power/).waitFor()
  const saved=await download(p)
  assert.deepEqual(saved.applications.map(h=>h.reviews[0].brief.id),['tools','delivery-review'])
  assert.equal(saved.active,'delivery-review')
  assert.deepEqual(saved.models,[model])
  await upload(p,{...saved,active:'missing'})
  await p.getByRole('alert').waitFor()
  assert.deepEqual(await download(p),saved)
  await fit(p)
})

test('Only the local project shelf links to the assistant project. No standalone file or external probe',async()=>{
  const index=new URL('../dist/index.html',import.meta.url)
  const page=await browser.newPage({offline:true,viewport:{width:320,height:820}})
  try{
    const link=page.getByRole('link',{name:'Assistant workspace'})
    await page.goto(index.href+'#projects')
    await heading(page,'Projects')
    assert.equal(await link.count(),0)
    const origin='http://127.0.0.1:4184/'
    await page.route(origin,route=>route.fulfill({contentType:'text/html',path:index.pathname}))
    await page.goto(origin+'#projects')
    await link.waitFor()
    assert.equal(await link.evaluate(a=>a.href),origin+'embed.html#project')
    await fit(page)
  }finally{await page.close()}
})

test('A presented project opens the selected step and rejects damage without falling back to examples',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'mv-present-'))
  const p=await browser.newPage({offline:true})
  t.after(async()=>{await p.close();await rm(dir,{recursive:true,force:true})})
  p.setDefaultTimeout(6000)
  const review=await makeReview({id:'seeds',revision:'a',title:'Seed bank',request:'Which seeds remain?',
    interpretation:'Check a tray.',outcome:'List each variety.',steps:[{id:'stock',title:'Inspect stock',
      action:'Count the packets.',kind:'human',owner:'Gardener',sources:[]}],
    checks:[],constraints:[],questions:[],proposal:'Check the labels.'},[])
  const h=selectReview(await startHistory({review,previous:null}),review.id,'stock')
  const w={format:'multiverse.project/2',id:'garden',name:'Garden',models:[],applications:[h],active:'seeds'}
  const file=join(dir,'garden.json'),body=JSON.stringify(w)
  await writeFile(file,body)
  const {page}=JSON.parse(execFileSync(process.execPath,['code/executive/proxy.mjs','present','--project',file,
    '--expect-project',createHash('sha256').update(body).digest('hex'),'--out',join(dir,'site')],{encoding:'utf8'}))
  await p.goto(page)
  await step(p).getByText('Count the packets.',{exact:true}).waitFor()
  assert.deepEqual(await download(p),w)
  const html=await readFile(new URL(page),'utf8')
  const replace=value=>html.replace(/(<script id="mv-project"[^>]*>)[^<]+/,'$1'+Buffer.from(JSON.stringify(value)).toString('base64'))
  await writeFile(new URL(page),replace({...w,active:null,applications:[]}))
  await p.reload()
  await heading(p,w.name)
  await writeFile(new URL(page),replace({...w,active:'missing'}))
  await p.reload()
  await p.getByRole('alert').waitFor()
  assert.equal(await p.locator('iframe').count(),0)
  assert.equal(await p.getByText(example.name).count(),0)
})

test('Identical application titles retain their distinct IDs on cards, citations and the switcher',async t=>{
  const p=await session(t,390,'')
  const original=example.applications[0].reviews[0]
  const applications=[]
  for(const id of ['north','south']){
    const review=await makeReview({...original.brief,id,title:'Follow a source',revision:'2'},original.models.slice(1))
    applications.push(await startHistory({review,previous:null}))
  }
  await upload(p,{...example,name:'Compare sources',applications,active:'north'})
  await heading(p,'Compare sources')
  for(const id of ['north','south'])assert.ok((await button(p,new RegExp('Open Follow a source.*'+id)).innerText()).includes(id))
  await press(p,/World models/)
  await p.locator('summary',{hasText:'stdo-ux · Rev 1'}).press('Enter')
  await p.locator('summary',{hasText:'The effect boundary'}).press('Enter')
  await press(p,/Follow a source.*south.*Follow a shared source/)
  await step(p).getByText(/Check the exact source revision/).waitFor()
  const picker=p.getByLabel('Application',{exact:true})
  assert.equal(await picker.inputValue(),'south')
  assert.deepEqual(await picker.locator('option').allTextContents(),['Follow a source · north','Follow a source · south'])
  await pick(p,'north')
  const file=await download(p)
  assert.equal(file.active,'north')
  assert.deepEqual(file.applications.map(h=>h.step),[null,'inspect'])
  await fit(p)
})
