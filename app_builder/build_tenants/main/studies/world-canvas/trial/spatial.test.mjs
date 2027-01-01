// One browser render at each size. Neither measurements nor the full catalogue enter the pane.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {catalogue, staticSource} from './catalogue.mjs'
import {serve} from './server.mjs'
import {check} from './verdict.mjs'

const bytes = s => Buffer.byteLength(s)
const fixed = {x:0,y:0,w:4,h:4}
const visible = (p,w) => p.x>=w.x && p.y>=w.y && p.x<w.x+w.w && p.y<w.y+w.h
const canonical = body => body.replace(/"revision":"[a-f0-9]{64}"/,'"revision":"<changed>"')
const extra = (n,dense=false,groups=1) => Array.from({length:n},(_,i)=>({
  id:'extra-'+i, title:'Sample '+i, group:'group-'+i%groups, skin:'assembly',
  x:dense?1+i%3:100+i%4, y:Math.floor(i/4)%3
}))

async function rendered(browser,places) {
  let raw=0
  const source=staticSource(new Proxy(places,{get(a,k){
    if(typeof k==='string'&&/^\d+$/.test(k))raw++
    return a[k]
  }}))
  raw=0
  const service=await serve(source)
  const page=await browser.newPage({viewport:{width:1270,height:830},reducedMotion:'reduce'})
  const errors=[]
  try {
    page.setDefaultTimeout(5000)
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',r=>r.request().url().startsWith(service.url)?r.continue():r.abort())
    const pending=page.waitForResponse(r=>r.url().startsWith(service.url+'read?'))
    await page.goto(service.url)
    const response=await pending
    assert.equal(response.status(),200)
    const body=await response.text(), answer=JSON.parse(body).reply.answer
    assert.deepEqual(answer.question.window,fixed)
    assert.match(answer.revision,/^[a-f0-9]{64}$/)
    assert.equal(answer.confirmed,null)
    const controls=page.locator('[data-place]')
    await controls.first().waitFor()
    const ids=await controls.evaluateAll(nodes=>nodes.map(n=>n.dataset.place).sort())
    assert.deepEqual(ids,places.filter(p=>visible(p,fixed)).map(p=>p.id).sort())
    assert.equal(ids.length,13)
    assert.equal(answer.view.items.length,ids.length)
    assert.deepEqual(errors,[])
    return {body,work:{size:places.length,raw,...source.work(),bytes:bytes(body),controls:ids.length}}
  } finally { await page.close(); await service.close() }
}

export async function growth(run) {
  const places=catalogue(run)
  assert.equal(places.length,39)
  const browser=await chromium.launch({headless:true})
  const reads=[]
  try {
    for(const n of [0,351,3861,100000])reads.push(await rendered(browser,[...places,...extra(n)]))
  } finally {await browser.close()}
  const work=reads.map(r=>r.work)
  check(6,work.every(w=>w.raw===0 && w.rows===13 && w.cells===16),{work})
  assert.equal(new Set(reads.map(r=>JSON.parse(r.body).reply.answer.revision)).size,4)
  check(7,reads.every(r=>canonical(r.body)===canonical(reads[0].body)),{
    bytes:work.map(w=>w.bytes),compared:'full HTTP body except revision'
  })
}

async function withProject(places,run) {
  const source=staticSource(places)
  const host=await serve(source)
  let seq=0
  try {
    await run(async (window,options={})=>{
      const input={id:'check-'+(++seq),window,position:null,...options}
      const response=await fetch(host.url+'read?'+encodeURIComponent(JSON.stringify(input)))
      const body=await response.text()
      return {status:response.status,bytes:bytes(body),work:source.work(),
        answer:response.ok?JSON.parse(body).reply.answer:null}
    })
  }finally{await host.close()}
}

export async function crowded(run) {
  const cases=[]
  for(const groups of [2,2000]) {
    const places=[...catalogue(run),...extra(4000,true,groups),...extra(83).map(p=>({...p,id:'far-'+p.id}))]
    await withProject(places,async get=>{
      const window={x:1,y:0,w:3,h:3}
      const {answer,bytes,status,work}=await get(window)
      const view=answer?.view,items=view?.items??[]
      const hits=places.filter(p=>visible(p,window))
      const count=items.reduce((n,p)=>n+p.count,0)
      const correct=items.every(p=>p.w>0&&p.h>0&&p.x>=window.x&&p.y>=window.y&&
        p.x+p.w<=window.x+window.w&&p.y+p.h<=window.y+window.h&&
        p.count===hits.filter(row=>visible(row,p)).length)
      assert.equal(new Set(hits.filter(p=>p.id.startsWith('extra-')).map(p=>p.group)).size,groups)
      const valid=status===200 && view.kind==='summary' && view.crowded===true &&
        items.length<=16 && bytes<=12288 && correct && count===hits.length &&
        hits.every(p=>items.filter(bucket=>visible(p,bucket)).length===1) && work.rows===0
      cases.push({groups,status,expected:hits.length,count,bytes,regions:items.length,...work,valid})
    })
  }
  check(8,cases.every(c=>c.valid),{cases})
}

export async function identity(run) {
  const before=catalogue(run)
  const section=before.find(p=>p.title===run.sections[0].title)
  const neighbour=before.find(p=>p.title===run.sections[3].title)
  const lookup=p=>({...fixed,x:p.x,y:p.y,target:p.id})
  let revision
  await withProject(before,async get=>{
    const {answer}=await get(lookup(section))
    assert.equal(answer.view.items[0].title,section.title)
    revision=answer.revision
    assert.equal((await get(lookup(neighbour))).answer.view.items[0].title,neighbour.title)
  })
  // Rebuild from the changed source. Preserve all surviving saved coordinates.
  const changed={...run,sections:run.sections.slice(1),frames:run.frames.map(f=>({
    ...f,inputs:f.inputs.filter(m=>m.ref!==run.sections[0].id)
  }))}
  const remaining=catalogue(changed,before)
  await withProject(remaining,async get=>{
    const removed=await get(lookup(section)), kept=await get(lookup(neighbour))
    const stale=await get({...lookup(neighbour),revision})
    const opens=r=>r.answer?.view.items[0]?.title??null
    check(9,removed.status===400 && stale.status===400 && opens(kept)===neighbour.title &&
      kept.answer.view.items[0].x===neighbour.x && kept.answer.view.items[0].y===neighbour.y,
      {removed:section.title,reopened:opens(removed),survivor:neighbour.title,actual:opens(kept),stale:stale.status})
  })
}
