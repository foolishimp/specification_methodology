// T-012 · Same offline projection from an example, the assistant's HTML or a review file.
import assert from 'node:assert/strict'
import {after,before,test} from 'node:test'
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import {makeReview,proposalText,verifyPacket} from '../code/executive/review.ts'

const entry=new URL('../dist/index.html',import.meta.url)
const html=await readFile(entry,'utf8')
const marker='<script id="mv-review" type="application/octet-stream"></script>'
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>await browser?.close())
const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const enter=(p,name)=>button(p,name).press('Enter')
const heading=(p,name)=>p.getByRole('heading',{name,exact:true}).first().waitFor()
const fit=async p=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
async function open(t,url=entry.href+'#review',width=1280,colorScheme='light'){
  const context=await browser.newContext({offline:true,serviceWorkers:'block',reducedMotion:'reduce',
    colorScheme,viewport:{width,height:820}})
  const p=await context.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(r.url().split('#')[0]!==url.split('#')[0]||r.method()!=='GET')errors.push(r.url())})
  p.setDefaultTimeout(5000)
  await p.addInitScript(()=>{
    window.writes=[]
    for(const op of ['setItem','removeItem','clear']){
      const fn=Storage.prototype[op]
      Storage.prototype[op]=function(...args){window.writes.push(op);return fn.apply(this,args)}
    }
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('Unavailable')}}})
  })
  t.after(async()=>{
    assert.deepEqual(await p.evaluate(()=>window.writes),[])
    await context.close()
    assert.deepEqual(errors,[])
  })
  await p.goto(url)
  return p
}
async function standalone(t,data){
  assert.equal(html.split(marker).length,2)
  const dir=await mkdtemp(join(tmpdir(),'mv-view-')),name=join(dir,'review.html')
  const encoded=Buffer.from(JSON.stringify(data)).toString('base64')
  await writeFile(name,html.replace(marker,marker.replace('</script>',encoded+'</script>')))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  return pathToFileURL(name).href
}
async function upload(p,data){
  const event=p.waitForEvent('filechooser')
  await enter(p,'Open review')
  await (await event).setFiles({name:'review.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
}
async function download(p){
  const event=p.waitForEvent('download')
  await enter(p,'Download review')
  return JSON.parse(await readFile(await (await event).path(),'utf8'))
}
async function accessibility(t,p){
  const {violations,incomplete}=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
  t.diagnostic(incomplete.length+' automated checks need manual inspection')
  assert.deepEqual(violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),[])
}

for(const [width,theme] of [[1280,'light'],[320,'dark']]){
  test('Review a revision, inspect a source and hand back the exact step · '+width,async t=>{
    const p=await open(t,entry.href+'#projects',width,theme)
    await p.getByRole('link',{name:'Review',exact:true}).press('Enter')
    await heading(p,'Build the next Multiverse')
    assert.equal(new URL(p.url()).hash,'#review')
    const packet=await verifyPacket(await download(p))
    const {review,previous}=packet
    assert.ok(previous)
    assert.equal(review.previous,previous.id)
    const {brief}=review
    assert.equal(brief.request,previous.brief.request)
    for(const text of [brief.request,brief.interpretation,brief.questions[0],brief.outcome])
      assert.ok((await p.locator('main').innerText()).includes(text))
    await fit(p)
    await accessibility(t,p)
    await enter(p,'Changes')
    for(const text of [brief.feedback,previous.brief.outcome,brief.outcome])
      assert.ok((await p.locator('main').innerText()).includes(text))
    await fit(p)
    await enter(p,'Flow and sources')
    const step=brief.steps[1]
    await enter(p,new RegExp(step.title))
    const detail=p.getByRole('region',{name:'Step detail'})
    assert.ok((await detail.innerText()).includes(step.action))
    const source=step.sources[0]
    await detail.locator('summary').first().press('Enter')
    const evidence=review.models.find(m=>m.id===source.model&&m.revision===source.revision)
      .items.find(i=>i.id===source.item).evidence[0]
    for(const text of [source.model,source.revision,source.item,evidence.source])
      assert.ok((await detail.innerText()).includes(text))
    await fit(p)
    await enter(p,'Give feedback')
    const d=p.getByRole('dialog',{name:'Give feedback'})
    const input=d.getByLabel('Your feedback')
    assert.ok(await input.evaluate(el=>el===document.activeElement))
    await input.fill('Who confirms the candidate?')
    await enter(d,'Copy note')
    await d.getByText(/copy manually/i).waitFor()
    const note=d.getByLabel('Note for the conversation')
    const value=await note.inputValue()
    for(const text of [review.id,brief.revision,step.id,step.title,'Who confirms the candidate?'])
      assert.ok(value.includes(text))
    assert.ok(await note.evaluate(el=>el===document.activeElement&&el.selectionEnd===el.value.length))
    await p.keyboard.press('Escape')
    assert.ok(await button(p,'Give feedback').evaluate(el=>el===document.activeElement))
    await enter(p,'Play')
    const play=p.getByRole('dialog',{name:'Play and replay'})
    await heading(play,brief.steps[0].title)
    await enter(play,'Next step')
    await heading(play,step.title)
    await enter(play,'Close')
    await enter(p,'Builder proposal')
    assert.equal(await p.locator('pre').textContent(),proposalText(review))
    assert.ok((await p.locator('main').innerText()).includes(brief.checks[0]))
    await fit(p)
    assert.deepEqual(await download(p),packet)
    await p.getByRole('link',{name:'Projects'}).press('Enter')
    await heading(p,'Projects')
  })
}

test('Another design uses the same view and its separate supplied simulation',async t=>{
  const p=await open(t)
  await heading(p,'Build the next Multiverse')
  await p.getByLabel('Example reviews').selectOption({label:'Oil and power'})
  await heading(p,'Oil and power')
  const packet=await verifyPacket(await download(p))
  assert.equal(packet.previous,null)
  await enter(p,'Scenario')
  const simulation=p.getByRole('dialog',{name:/Simulation record/})
  await enter(simulation,'Try inputs')
  await enter(simulation,'View record')
  await enter(simulation,'Close')
  assert.deepEqual(await download(p),packet)
})

const first=()=>makeReview({id:'seed-bank',revision:'alpha',title:'Graines · 苗',request:'</script><img src="x">',
  interpretation:'Preserve the labels.',proposal:'Compare the labels.',outcome:'A complete inventory.',
  questions:[],checks:[],steps:[],constraints:[]},[])
test('Standalone HTML starts on its verified review and accepts an unrelated JSON packet',async t=>{
  const a={review:await first(),previous:null}
  const p=await open(t,await standalone(t,a))
  await heading(p,a.review.brief.title)
  assert.ok((await p.locator('main').innerText()).includes(a.review.brief.request))
  assert.deepEqual(await download(p),a)
  assert.equal(await p.locator('main img').count(),0)
  await enter(p,'Flow and sources')
  await p.getByText(/No steps/i).first().waitFor()
  const b={review:await makeReview({...a.review.brief,id:'other',title:'Fresh copy',steps:[
    {id:'collect',title:'Collect tags',owner:'Gardener',kind:'human',action:'Label bags.',sources:[]}]},[]),previous:null}
  await upload(p,b)
  await heading(p,'Fresh copy')
  await enter(p,'Flow and sources')
  await p.getByText(/No sources/i).first().waitFor()
  assert.deepEqual(await download(p),b)
  await upload(p,{...a,review:{...a.review,id:b.review.id}})
  await p.getByRole('alert').waitFor()
  assert.deepEqual(await download(p),b)
  await p.reload()
  await heading(p,a.review.brief.title)
})

test('An invalid embedded packet never impersonates a demonstration',async t=>{
  const p=await open(t,await standalone(t,{review:null,previous:null}))
  await p.getByRole('alert').waitFor()
  assert.equal(await button(p,'Download review').count(),0)
  assert.doesNotMatch(await p.locator('main').innerText(),/Build the next Multiverse/)
  const packet={review:await first(),previous:null}
  await upload(p,packet)
  await heading(p,packet.review.brief.title)
  assert.deepEqual(await download(p),packet)
})

// T-017 · Compare a first flow and a later revision without changing the original.
for(const [width,theme] of [[1180,'light'],[320,'dark']]){
  test('Proposed flow keeps step identities, exact pins and earlier obligations · '+width,async t=>{
    const {exampleProject}=await import('../../../examples/one-project/example.mjs')
    const {sources}=await import('../code/executive/project.ts')
    const models=sources(await exampleProject()).map(s=>s.model)
    const brief=async file=>JSON.parse(await readFile('../../examples/one-project/'+file+'.json','utf8'))
    const original=await makeReview(await brief('requirement'),models)
    const plan=await makeReview(await brief('flow'),models,original)
    assert.equal(original.brief.steps.length,0)
    const p=await open(t,await standalone(t,{review:plan,previous:original}),width,theme)
    await enter(p,'Changes')
    const region=p.getByRole('region',{name:'Flow changes'})
    const rows=region.getByRole('article')
    assert.equal(await rows.count(),5)
    for(const [i,s] of plan.brief.steps.entries()){
      const text=await rows.nth(i).innerText()
      for(const value of ['Added step',s.title,s.id,s.owner,s.action,...s.sources.map(r=>r.model+' · Rev '+r.revision+' · '+r.item)])
        assert.ok(text.includes(value),value)
    }
    await fit(p)
    const b=plan.brief,[scope,split,replay,back,choose]=b.steps
    const moved={...replay,kind:'mixed',owner:'Trial group',action:'Ask a modeller to compare both visits.',
      sources:[{...replay.sources[0],revision:'2'},replay.sources[1]]}
    const added={...split,id:'another-team',owner:'Second team'}
    const extra={...models.find(m=>m.id==='workstreams'),revision:'2'}
    const review=await makeReview({...b,revision:'trial',feedback:'Compare responsibilities.',
      checks:[b.checks[0],'Inspect both visits.'],constraints:[b.constraints[1],'Keep the old recording.'],
      steps:[moved,scope,added,back,choose]},[...models,extra],plan)
    await upload(p,{review,previous:plan})
    await p.getByText('Revision trial',{exact:false}).first().waitFor()
    await enter(p,'Changes')
    assert.equal(await rows.count(),4)
    const motion=rows.filter({hasText:'Trial group'})
    const text=await motion.innerText()
    for(const value of ['Moved 3 → 1','Reassigned','Program','Human + program',replay.owner,replay.action,moved.action,
      'workstreams · Rev 1 · H','workstreams · Rev 2 · H','stdo-ux · Rev 1 · proof'])
      assert.ok(text.includes(value),value)
    assert.equal(await motion.getByText('Source added').count(),1)
    assert.equal(await motion.getByText('Source removed').count(),2)
    const namesakes=rows.filter({hasText:split.title})
    assert.equal(await namesakes.count(),2)
    assert.match(await namesakes.filter({hasText:split.id}).innerText(),/Removed step/)
    assert.match(await namesakes.filter({hasText:added.id}).innerText(),/Added step/)
    const terms=p.getByRole('region',{name:'Checks and constraints'})
    for(const value of [b.checks[1],b.checks[2],b.constraints[0]])
      assert.match(await terms.getByRole('listitem').filter({hasText:value}).innerText(),/Removed/)
    for(const value of [review.brief.checks[1],review.brief.constraints[1]])
      assert.match(await terms.getByRole('listitem').filter({hasText:value}).innerText(),/Added/)
    await fit(p)
    await accessibility(t,p)
    assert.deepEqual(await download(p),{review,previous:plan})
  })
}
