import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {cpSync,mkdirSync,mkdtempSync,rmSync,symlinkSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {test} from 'node:test'
import {chromium} from 'playwright'
import {blank} from '../studies/world-canvas/workspace.mjs'

const source=fileURLToPath(new URL('../',import.meta.url))
function checkout(t){
  const root=mkdtempSync(join(tmpdir(),'mv-independent-'))
  t.after(()=>rmSync(root,{force:true,recursive:true}))
  const cwd=join(root,'build_tenants/main')
  mkdirSync(cwd,{recursive:true})
  symlinkSync(join(source,'node_modules'),join(cwd,'node_modules'),'dir')
  for(const name of ['package.json','tsconfig.json','code','design/editor','studies/world-canvas',
    'studies/navigation-calculus-5/input.mjs','studies/navigation-calculus-5/geometry.mjs'])
    cpSync(join(source,name),join(cwd,name),{recursive:true})
  return {cwd,root}
}

test('New world does not install any examples into the project',()=>{
  const {apps,library,runs}=blank()
  assert.deepEqual([library.length,apps[0].units.length,runs.length],[0,0,0])
})

test('B-011 · build, compose, run, navigate and reopen without the examples directory',async t=>{
  const {cwd}=checkout(t)
  // The copy also lacks the optional calculators. No hidden static import
  // is allowed to keep a domain alive when the examples are absent.
  for(const name of ['creature','creature-policy','oil','production','settlement'])
    rmSync(join(cwd,'code/world-models',name+'.ts'),{force:true})
  const {examples,kinds}=await import(pathToFileURL(join(cwd,'code/world.ts')))
  assert.deepEqual(examples,[])
  assert.deepEqual([...new Set(kinds().map(k=>k.split('/')[0]))],['measure@1'])
  execFileSync('npm',['run','build'],{cwd,stdio:'inherit'})
  const canvas=join(cwd,'dist/multiverse-lab/world-canvas/index.html')
  assert.doesNotMatch(readFileSync(canvas,'utf8'),/Harbour Works|creature@1|oil@1|energy@1|settlement@1\/price/)
  const browser=await chromium.launch()
  t.after(()=>browser.close())
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
  page.setDefaultTimeout(5000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route(/^https?:/,r=>{errors.push(r.request().url());return r.abort()})
  const button=name=>page.getByRole('button',{name,exact:true})
  const click=name=>button(name).click()
  const entry=pathToFileURL(join(cwd,'dist/index.html')).href
  await page.goto(entry)
  await page.getByRole('heading',{name:'Projects'}).waitFor()
  assert.equal(await page.getByText('Start with an example').count(),0)
  await click('World Builder')
  await page.locator('#world-first').waitFor()
  assert.equal(await page.locator('#world-sample').count(),0)
  await page.goto(entry+'#projects')
  await page.getByRole('link',{name:'Open canvas'}).click()
  assert.equal(await button('Harbour Works').count(),0)
  await click('New world')
  assert.equal(await button('Add examples').count(),0)
  await click('New model')
  await page.getByLabel('Name',{exact:true}).fill('Books')
  await page.getByLabel('Purpose').fill('Count books')
  await page.getByLabel('Input unit').fill('books')
  await click('Add model')
  async function place(model){
    await button('Place '+model).press('Enter')
    await page.getByRole('region',{name:'Canvas'}).press('Enter')
  }
  await place('Books')
  await click('Save as model')
  await click('Save model')
  await click('New app')
  await click('Create app')
  await place('Application 1 model')
  await click('Run app')
  const count=page.getByText('1 books',{exact:true}).first()
  await count.waitFor()
  await click('HUD')
  await click('Inspect this canvas')
  const inspection=page.getByRole('region',{name:'Captured visit'})
  assert.match(await inspection.innerText(),/mv\.canvas\.\d+/)
  assert.match(await inspection.innerText(),/1 books/)
  await click('Close inspection')
  await click('Hide')
  await click('Systems')
  await click('Timeline')
  await click('World')
  await click('Save project')
  await page.reload()
  await click('Resume Untitled world')
  await count.waitFor()
  await page.goto(pathToFileURL(canvas).href+'#harbour')
  await page.reload()
  await button('New world').waitFor()
  assert.deepEqual(errors,[])
})

test('B-011 · missing oil removes dependent projects and leaves unrelated models usable',async t=>{
  const {cwd,root}=checkout(t)
  cpSync(join(source,'../../examples'),join(root,'examples'),{recursive:true,
    filter:path=>!path.endsWith('/oil-power')})
  const from=path=>import(pathToFileURL(join(cwd,path)))
  const {examples,exampleWorld,evaluateWorld,kinds}=await from('code/world.ts')
  assert.equal(examples.some(e=>e.id==='oil'),false)
  assert.equal(kinds().some(kind=>kind.startsWith('oil@')),false)
  assert.ok(evaluateWorld(exampleWorld('energy')).ok)
  assert.ok(examples.some(e=>e.id==='living-cycle'))
  const {starters}=await from('code/projects/starters/catalogue.ts')
  const design=starters.find(s=>s.key==='oil-app')
  assert.ok(design.data)
  assert.equal(design.scenario,null)
  const {projects}=await from('studies/world-canvas/examples.mjs')
  assert.deepEqual(projects(),[])
  const {blank}=await from('studies/world-canvas/workspace.mjs')
  assert.deepEqual(blank().library,[])
})

test('B-011 · leftover demo files cannot force a removed catalogue into the build',t=>{
  const {cwd,root}=checkout(t)
  cpSync(join(source,'../../examples'),join(root,'examples'),{recursive:true,
    filter:path=>!path.endsWith('/starters.json')})
  execFileSync(process.execPath,['code/preview.mjs'],{cwd,stdio:'inherit'})
  const main=readFileSync(join(cwd,'dist/index.html'),'utf8')
  const head=main.slice(0,main.indexOf('</head>'))
  assert.ok(head.includes('<meta name="mv-canvas"'))
  assert.ok(!head.includes('<meta name="mv-assistant"'))
})
