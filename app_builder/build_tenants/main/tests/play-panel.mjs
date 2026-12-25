import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'

const active=(p,name)=>p.getByRole('button',{name,exact:true})
const press=(p,name)=>active(p,name).press('Enter')

// Measure the rendered labels after each layout change, including the split
// layout where the canvas becomes narrow again while the viewport grows.
function geometry(scene){
  const canvas=scene.querySelector('.sy-map')
  if(canvas.getBoundingClientRect().height<120)return ['missing floor']
  const misses=[]
  const edge=scene.getBoundingClientRect()
  const boxes=[]
  const overlap=(a,b)=>a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y
  const inside=b=>b.x>=edge.x&&b.y>=edge.y&&b.right<=edge.right&&b.bottom<=edge.bottom
  const marker=canvas.querySelector('[data-event-cue] circle')?.getBoundingClientRect()
  const captions=[...scene.querySelectorAll('.sy-caption')].filter(el=>el.offsetWidth)
  const stations=[...canvas.querySelectorAll('.sy-station')]
  const narrow=canvas.getBoundingClientRect().width<730
  const compact=narrow&&canvas.dataset.zoom==='false'
  if(captions.length!==(compact?4:0))misses.push(['captions',captions.length,compact])
  for(const [i,el] of captions.entries()){
    const box=el.getBoundingClientRect()
    const status=el.querySelector('span')
    const label=stations[i].querySelector('.sy-label text')
    if(label.textContent!==el.firstChild.textContent+' · '+status.textContent)misses.push(['value',i])
    if(!inside(box)||box.height<36||el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1||
      [el,status].some(node=>parseFloat(getComputedStyle(node).fontSize)<13))misses.push(['bounds',i,box.toJSON()])
    if(boxes.some(other=>overlap(box,other))||marker&&overlap(box,marker))misses.push(['collision',i])
    boxes.push(box)
  }
  if(!compact){
    const labels=canvas.querySelectorAll('.sy-label text')
    if(labels.length!==(canvas.dataset.zoom==='true'?1:4))misses.push(['visible labels',labels.length])
    for(const label of labels){
      if(!inside(label.getBoundingClientRect()))misses.push(['cut off',label.textContent])
      const font=parseFloat(getComputedStyle(label).fontSize)*label.getScreenCTM().a
      if(font<12.99)misses.push(['font',font])
    }
  }
  const line=scene.querySelector('.sy-event-line')
  if((narrow||canvas.dataset.zoom==='true')&&!line.offsetHeight)misses.push('event text')
  if(document.documentElement.scrollWidth>innerWidth)misses.push('page width')
  return misses
}

export async function inspectPanel(p,url){
  p.setDefaultTimeout(4000)
  const scene=p.locator('.sy-scene'),items=p.locator('.sy-caption')
  async function resize(width){
    await p.setViewportSize({width,height:785})
    await p.waitForFunction(()=>{
      const board=document.querySelector('.sy-board'),w=board.getBoundingClientRect().width
      return board.dataset.scale===(w<350?'small':w<730?'compact':'full')
    })
  }
  for(const fragment of ['','#oil','#handover']){
    await p.goto('about:blank')
    await p.goto(url+fragment)
    await press(p,'Step')
    await p.evaluate(()=>document.fonts.ready)
    const state=async()=>[await p.getByRole('slider').inputValue(),await p.locator('.sy-history').innerText()]
    const before=await state()
    const check=async label=>assert.deepEqual(await scene.evaluate(geometry),[],fragment+' '+label)
    const reopen=async()=>{
      const saved=await state()
      const download=p.waitForEvent('download')
      await press(p,'Save run')
      const file=await download
      await p.reload()
      const buffer=await readFile(await file.path())
      await p.locator('input[type=file]').setInputFiles({name:'trial.json',mimeType:'application/json',buffer})
      await p.waitForFunction(value=>document.querySelector('input[type=range]').value===value,saved[0])
      await check('reopen')
      assert.deepEqual(await state(),saved)
    }
    await reopen()
    for(const camera of ['Isometric','Top down']){
      await press(p,camera)
      for(const width of [320,360,430,680,795,796,950,951,1060,1280]){
        await resize(width)
        await check(camera+' '+width)
      }
      await resize(320)
      for(const name of ['Cost',fragment==='#oil'?'Timing':'Capacity','Authority','Flow']){
        await press(p,name)
        await check(camera+' '+name)
        if(fragment==='#oil')assert.doesNotMatch(await scene.innerText(),/18:07|18:15|17:55/)
      }
      const names=await p.locator('.sy-places button').allTextContents()
      assert.equal(names.length,4)
      for(const [i,name] of names.entries()){
        const item=items.nth(i)
        await item.hover()
        await item.click()
        assert.equal(await active(p,name).getAttribute('aria-pressed'),'true')
        assert.equal(await item.getAttribute('aria-pressed'),'true')
      }
      await items.first().press('Enter')
      await items.nth(2).press('Shift+Enter')
      const focused=()=>p.evaluate(()=>document.activeElement===document.querySelectorAll('.sy-caption')[2]&&
        document.activeElement.matches(':focus-visible'))
      assert.ok(await focused())
      await resize(1280)
      assert.ok(await focused(),'Resizing must keep the focused station')
      await resize(320)
      assert.ok(await focused())
      assert.equal(await items.first().getAttribute('aria-pressed'),'true')
      await press(p,'Next inspection')
      assert.equal(await items.nth(2).getAttribute('aria-pressed'),'true')
      await press(p,'Authority')
      await press(p,'Zoom in')
      for(const name of names){
        await press(p,name)
        await check(camera+' zoom '+name)
      }
      await press(p,'Zoom out')
      await press(p,'Flow')
      assert.deepEqual(await state(),before)
    }
    if(!fragment){
      for(const action of ['Step','Withhold answer','Fork at decision','Accept in simulation','Step','Step','Step']){
        await press(p,action)
        for(const camera of ['Isometric','Top down']){
          await press(p,camera)
          await check(camera+' '+action)
          assert.ok(await scene.locator('[data-event-cue] circle').first().isVisible(),camera+' '+action)
          assert.equal(await p.evaluate(()=>document.getAnimations().length),0)
        }
        if(action==='Accept in simulation'){
          await resize(1320)
          await reopen()
          await resize(320)
        }
      }
      assert.match(await scene.locator('.sy-event-line').innerText(),/Release → Queue · B eligible/)
    }
  }
}
