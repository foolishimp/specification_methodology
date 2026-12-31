import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

const apps = process.argv.slice(2)
assert.ok(apps.length === 1 || apps.length === 2,'Supply seed and optionally successor absolute paths')
const dir = mkdtempSync(join(tmpdir(),'t039-'))
const make = fileURLToPath(new URL('./make.mjs',import.meta.url))
const home = join(dir,'index.html')
writeFileSync(home,'<!doctype html><title>Study</title>')
try {
  for (const [i,app] of apps.entries()){
    const label = i ? 'successor' : 'seed'
    const out = join(dir,label+'.html')
    execFileSync(process.execPath,[make,'--app',app,'--out',out,'--label',label],{stdio:'inherit'})
    const html = readFileSync(out,'utf8')
    const source = Buffer.from(html.match(/id="original"[^>]*>([^<]+)/)[1],'base64')
    assert.ok(source.equals(readFileSync(app)))
    assert.equal(createHash('sha256').update(source).digest('hex'),html.match(/app-sha256" content="(.*?)"/)[1])
    for (const width of [1344,390]) await exercise(out,width)
  }
} finally {
  rmSync(dir,{recursive:true,force:true})
}

async function exercise(out,width){
  const browser = await chromium.launch({args:['--single-process','--no-zygote','--disable-gpu'],
    executablePath:process.env.CHROMIUM_PATH})
  try {
    await check(browser,out,width)
  } finally {
    await browser.close()
  }
}

async function check(browser,out,width){
  const url = pathToFileURL(out).href
  const context = await browser.newContext({offline:true,viewport:{width,height:826}})
  const p = await context.newPage()
  p.setDefaultTimeout(4500)
  const faults = []
  p.on('request',r=>{if (![url,pathToFileURL(home).href].includes(r.url())) faults.push(r.url())})
  p.on('console',m=>{if(m.type()==='error') faults.push(m.text())})
  p.on('pageerror',e=>faults.push(e.message))
  p.on('dialog',d=>{faults.push(d.message());return d.accept()})
  const cdp = await context.newCDPSession(p)
  await cdp.send('DOMStorage.enable')
  for (const event of ['ItemAdded','ItemRemoved','ItemUpdated','ItemsCleared'])
    cdp.on('DOMStorage.domStorage'+event,()=>faults.push(event))
  await p.addInitScript(()=>{
    Object.defineProperty(window,'localStorage',{configurable:true,get(){
      console.error('Unexpected native storage read')
      throw Error('Native storage unavailable')
    }})
    window.opens = 0
    // document.open clears document listeners. Observe native clicks on the prototype instead.
    const click = HTMLElement.prototype.click
    HTMLElement.prototype.click = function(){
      if(this.ariaLabel?.startsWith('Open T039 · ')) window.opens++
      return click.call(this)
    }
  })
  const entries = JSON.parse(readFileSync(new URL('../01-observation/results/'+width+'-storage.json',import.meta.url)))
    .origins[0].localStorage.map(({name,value})=>[name,value])
  const prior = JSON.parse(entries.find(([k])=>k.startsWith('multiverse.v1.project.'))[1]).trail.at(-1)
  const frame = p.frameLocator('iframe')
  async function ready(){
    await frame.locator('[data-place=evidence]:focus').waitFor()
    assert.ok(await p.evaluate(()=>{
      const rect = document.querySelector('iframe').getBoundingClientRect()
      return document.activeElement.tagName==='IFRAME' && document.body.scrollWidth<=innerWidth &&
        document.querySelector('header').getBoundingClientRect().bottom<=rect.top && rect.bottom<=innerHeight
    }))
    assert.equal(await frame.locator('[aria-label="Show trail"]').innerText(),'Trail · 9')
    assert.equal(await frame.locator('.pv-inspector [data-place=location]').innerText(),'Recorded checks')
    const state = await frame.locator('body').evaluate(()=>{
      const el = document.activeElement
      const r = el.getBoundingClientRect()
      return {opens,origin,visible:document.hasFocus() && el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),
        items:Array.from({length:localStorage.length},(_,i)=>[localStorage.key(i),localStorage.getItem(localStorage.key(i))])}
    })
    assert.deepEqual(state,{opens:1,origin:'null',visible:true,items:entries})
  }
  await p.goto(url)
  await ready()
  const back = frame.locator('.pv-route [aria-label=Back]')
  for(let i=0;i<20 && !await back.evaluate(b=>b===document.activeElement);i++) await p.keyboard.press('Tab')
  assert.ok(await back.evaluate(b=>b===document.activeElement))
  await p.keyboard.press('Enter')
  await frame.getByText('Trail · 8',{exact:true}).waitFor()
  assert.equal(await frame.locator('.pv-inspector [data-place=location]').innerText(),'Choose a task')
  assert.equal(await frame.locator(':focus').getAttribute('data-place'),prior.focus)
  await frame.locator('body').evaluate(()=>localStorage.clear())
  await p.getByRole('button',{name:'Restart'}).press('Enter')
  await ready()
  await p.getByRole('link',{name:'Study'}).click()
  assert.equal(p.url(),pathToFileURL(home).href)
  await p.addInitScript(()=>{
    if (self !== top) Object.defineProperty(window,'localStorage',{configurable:false,value:null})
  })
  await p.goto(url)
  await frame.getByText('Cannot start this isolated demo.').waitFor()
  assert.equal(await frame.locator('#root').count(),0)
  assert.deepEqual(faults,[])
  await context.close()
  console.log(new Date().toISOString(),width,'PASS')
}
