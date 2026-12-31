// Exercise the ordinary file chooser, local save, process restart and Back buttons.
import assert from 'node:assert/strict'
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL, fileURLToPath} from 'node:url'
import {chromium} from 'playwright'
import {findItem, key} from '../../../code/projects/model.ts'
import {connectionPlace, update} from '../../../code/projects/state.ts'
import {initial, transition} from '../../../code/projects/host.ts'
import {json, local, sha} from './io.mjs'

const models=json('models.json'), start=json('project.json')
const html=process.argv[2]?pathToFileURL(process.argv[2]):local('../../../dist/index.html')
const file=name=>fileURLToPath(local(name))

const report={started:new Date().toISOString(),node:process.version,
  playwright:JSON.parse(readFileSync(local('../../../node_modules/playwright/package.json'))).version,
  html:sha(readFileSync(html)),inputs:Object.fromEntries(['models.json','project.json','browser.mjs','io.mjs']
    .map(name=>[name,sha(readFileSync(local(name)))])),errors:[],unexpectedRequests:[],steps:[]}
const profile=mkdtempSync(join(tmpdir(),'mv-self-profile-'))
let context,page,inspector
const press=name=>page.getByRole('button',{name,exact:true}).press('Enter')
async function launch(){
  context=await chromium.launchPersistentContext(profile,{headless:true,executablePath:process.env.CHROMIUM_PATH,
    offline:true,serviceWorkers:'block',reducedMotion:'reduce',viewport:{width:1344,height:826}})
  context.setDefaultTimeout(10000)
  context.on('weberror',e=>report.errors.push(e.error().message))
  context.on('request',r=>{if(r.method()!=='GET'||r.url().split('#')[0]!==html.href)report.unexpectedRequests.push(r.url())})
  page=await context.newPage()
  // Observe storage calls without changing their inputs or outcomes.
  await page.addInitScript(()=>{
    window.storageCalls=[]
    for(const method of ['setItem','removeItem','clear']){
      const original=Storage.prototype[method]
      Storage.prototype[method]=function(...args){
        window.storageCalls.push([method,args[0]])
        return original.apply(this,args)
      }
    }
  })
  await page.goto(html.href+'#projects')
  report.build=await page.locator('meta[name="multiverse-build"]').getAttribute('content')
  report.browser=await page.evaluate(()=>navigator.userAgent)
  inspector=page.getByRole('region',{name:'Inspector'})
}
async function upload(name){
  const pending=page.waitForEvent('filechooser')
  await press('Import JSON')
  await (await pending).setFiles(file(name))
}
const open=()=>press('Open '+start.name+' · '+start.id)
const saved=()=>page.evaluate(id=>JSON.parse(localStorage.getItem('multiverse.v1.project.'+id)),start.id)
const writes=()=>page.evaluate(()=>window.storageCalls)
const where=()=>page.evaluate(()=>document.activeElement.dataset.place)
async function expectView(action,view){
  const item=findItem(models,view.selection)
  await inspector.getByRole('heading',{name:item.title,exact:true}).waitFor()
  await page.waitForFunction(place=>document.activeElement.dataset.place===place,view.focus)
  assert.equal(await where(),view.focus)
  const text=await inspector.innerText()
  assert.ok(text.includes(item.evidence[0].source))
  report.steps.push({action,subject:view.selection,title:item.title,focus:await where(),source:item.evidence[0].source})
}
try{
  assert.equal(report.html,'9e98e7d284afcceb66416f5989803502b08d198bbbebb0dff17f734f554322e3','Verify a new page before reusing this study')
  assert.equal(report.inputs['models.json'],json('snapshot.json').native['models.json'])
  assert.equal(report.inputs['project.json'],json('snapshot.json').native['project.json'])
  await launch()
  assert.equal(await saved(),null)
  await upload('models.json')
  await page.getByRole('article').filter({has:page.getByText('Multiverse study · multiverse',{exact:true})}).waitFor()
  await upload('project.json')
  await open()
  await expectView('import',start.view)
  assert.deepEqual(await saved(),start)
  await press('Zoom in')
  await press('Save')
  await page.getByText('Saved',{exact:true}).waitFor()
  const checkpoint=await saved()
  assert.equal(checkpoint.view.zoom,1.25)
  assert.deepEqual(checkpoint.trail,start.trail)
  report.importAndSave=await writes()
  report.checkpoint=checkpoint.view
  await context.close()
  await launch()
  await open()
  await expectView('restart',checkpoint.view)
  await page.getByText('125%',{exact:true}).waitFor()
  const shelf={catalog:models,projects:[checkpoint],issues:[]}
  let host=transition({...initial,shelf},{type:'resume',project:checkpoint})
  async function act(msg,origin){
    const prior=host.project
    const pure=update(prior,models,origin?{...msg,fromFocus:origin}:msg)
    assert.ifError(pure.error)
    host=transition(host,{type:'navigate',msg,origin})
    assert.deepEqual(host.project,pure.project)
    const view=host.project.view
    assert.deepEqual(host.commands,[{kind:'focus',place:view.focus,scrollY:view.scrollY}])
    if(origin){
      const button=inspector.getByRole('button').filter({hasText:findItem(models,msg.link.to).title})
      assert.equal(await button.getAttribute('data-place'),origin)
      await button.press('Enter')
    }else await press('Back')
    await expectView(msg.type,view)
    Object.assign(report.steps.at(-1),{expectedTrail:host.project.trail.length,headlessCommands:host.commands})
  }
  const route=['apps/return','computation/pop','software/update','implementation/slice','implementation/test']
  for(const destination of route){
    const current=host.project.view.selection
    const edge=models.find(m=>m.id===current.model).links.find(l=>
      l.from===current.item&&l.to.model+'/'+l.to.item===destination)
    assert.ok(edge,destination)
    await act({type:'follow',link:edge},connectionPlace(edge.to,'out',edge))
    if(destination==='implementation/slice'){
      await inspector.getByText(/state.ts takes trail/).waitFor()
      await inspector.getByRole('button',{name:/^Evidence · [0-9]+$/}).press('Enter')
      await inspector.getByRole('heading',{name:/^Evidence/}).waitFor()
      await page.screenshot({path:file('source.png')})
    }
  }
  for(const _ of route)await act({type:'back'})
  assert.equal(key(host.project.view.selection),key(start.view.selection))
  await page.getByText('125%',{exact:true}).waitFor()
  await act({type:'back'})
  assert.equal(host.project.view.selection.item,'whole')
  report.afterRestart=await writes()
  assert.deepEqual(report.afterRestart,[])
  assert.deepEqual(await saved(),checkpoint)
  assert.deepEqual(report.errors,[])
  assert.deepEqual(report.unexpectedRequests,[])
  report.outcome='satisfied'
  report.screen=sha(readFileSync(local('source.png')))
  report.finished=new Date().toISOString()
  writeFileSync(local('browser.json'),JSON.stringify(report,null,2)+'\n')
  console.log(report.build,report.steps.map(s=>s.subject.item).join(' → '),'no storage calls after restart')
}catch(error){
  const lines=error.message.split('\n')
  report.outcome='indeterminate'
  report.finished=new Date().toISOString()
  report.failure=[lines[0],...lines.filter(l=>l.includes('FATAL:')).slice(0,1)]
  writeFileSync(local('browser-attempt.json'),JSON.stringify(report,null,2)+'\n')
  throw error
}finally{
  await context?.close()
  rmSync(profile,{recursive:true,force:true})
}
