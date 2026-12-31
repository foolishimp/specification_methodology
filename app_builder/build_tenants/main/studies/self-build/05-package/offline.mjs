import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

const root = resolve(process.argv[2])
const url = name => pathToFileURL(join(root,name)).href
const chord = 'Alt+Shift+ArrowLeft'
const button = (page,name) => page.getByRole('button',{name,exact:true})

async function trial(p,kit,width){
  const frame = p.frameLocator('iframe')
  const back = frame.locator('.pv-route [aria-label=Back]')
  const evidence = frame.locator('[data-place=evidence]')
  const trail = n => frame.getByText('Trail · '+n,{exact:true}).waitFor()
  async function ready(){
    await frame.locator('[data-place=evidence]:focus').waitFor()
    await trail(9)
    assert.equal(await frame.locator('.pv-inspector [data-place=location]').innerText(),'Recorded checks')
  }
  async function restored(){
    await trail(8)
    assert.equal(await frame.locator('.pv-inspector [data-place=location]').innerText(),'Choose a task')
    const focus=frame.locator(':focus')
    assert.match(await focus.getAttribute('data-place'),/^edge-.*tested by/)
    assert.match(await focus.innerText(),/Recorded checks/)
  }
  await ready()
  assert.match(await p.locator('header').innerText(),new RegExp(kit,'i'))
  const keep = button(frame,'Keep')
  await keep.focus()
  await p.keyboard.press(chord)
  await trail(9)
  assert.ok(await keep.evaluate(el=>el===document.activeElement))
  await evidence.focus()
  await p.keyboard.press(chord)
  await trail(kit==='seed'?9:8)
  if(kit==='successor'){
    await restored()
    await button(p,'Restart').click()
    await ready()
  }
  for(let i=0;i<20 && !await back.evaluate(el=>el===document.activeElement);i++)
    await p.keyboard.press('Tab')
  const metrics = await back.evaluate(el=>{
    const r=el.getBoundingClientRect(), css=getComputedStyle(el)
    const hit=(x,y)=>el.contains(document.elementFromPoint(x,y))
    const bounds=node=>{
      const b=node.getBoundingClientRect()
      return [b.x,b.y,b.width,b.height,hit(b.x+b.width/2,b.y+b.height/2)]
    }
    const k=el.querySelector('kbd')
    return {focused:el.matches(':focus-visible'),title:el.title,chord:el.getAttribute('aria-keyshortcuts'),
      hint:k?.innerText,icon:bounds(el.querySelector('svg')),button:bounds(el),label:bounds(el.querySelector('span')),key:k&&bounds(k),
      outline:[css.outlineStyle,css.outlineWidth,css.outlineOffset,css.outlineColor],
      viewport:[innerWidth,innerHeight],opacity:css.opacity}
  })
  console.log(width,kit,JSON.stringify(metrics))
  const {button:[x,y,w,h,visible],label,outline,viewport,key}=metrics
  assert.ok(metrics.focused && visible && metrics.icon[4] && (width===390 ? !label[2] : label[4]) && metrics.opacity==='1')
  assert.ok(outline[0]!=='none' && parseFloat(outline[1])>0)
  const margin=parseFloat(outline[1])+parseFloat(outline[2])
  assert.ok(x>=margin && y>=margin && x+w+margin<=viewport[0] && y+h+margin<=viewport[1])
  const image=(await p.screenshot()).toString('base64')
  const box=await back.boundingBox()
  const counts=await p.evaluate(async ({image,box,metrics})=>{
    const img=new Image()
    img.src='data:image/png;base64,'+image
    await img.decode()
    const c=document.createElement('canvas')
    c.width=img.width
    c.height=img.height
    const ctx=c.getContext('2d')
    ctx.drawImage(img,0,0)
    const pixels=ctx.getImageData(0,0,c.width,c.height).data
    const {x,y,width:w,height:h}=box
    const ring=metrics.outline[3].match(/\d+/g).map(Number)
    const result={left:0,right:0,top:0,bottom:0}
    for(let j=Math.floor(y)-6;j<y+h+6;j++) for(let i=Math.floor(x)-6;i<x+w+6;i++){
      const offset=4*(j*c.width+i)
      if(!ring.every((v,k)=>pixels[offset+k]===v)) continue
      if(i<x) result.left++
      if(i>x+w) result.right++
      if(j<y) result.top++
      if(j>y+h) result.bottom++
    }
    for(const field of ['icon','label','key']){
      const rect=metrics[field]
      if(!rect?.[2]) continue
      const area=ctx.getImageData(Math.round(x+rect[0]-metrics.button[0]),
        Math.round(y+rect[1]-metrics.button[1]),Math.floor(rect[2]),Math.floor(rect[3])).data
      const brightness=[]
      for(let n=0;n<area.length;n+=4) brightness.push((area[n]+area[n+1]+area[n+2])/3)
      result[field]=Math.round(Math.max(...brightness)-Math.min(...brightness))
    }
    return result
  },{image,box,metrics})
  console.log('outline pixels and ink ranges',JSON.stringify(counts))
  assert.ok(Object.values(counts).every(n=>n>10))
  if(kit==='successor'){
    assert.equal(metrics.title,'Back with focus on the Evidence or location heading · '+chord)
    assert.equal(metrics.chord,chord)
    assert.equal(metrics.hint,'⌥⇧←')
    assert.ok(key[4] && key[0]>=x && key[0]+key[2]<=x+w &&
      key[1]>=label[1]+label[3] && key[1]+key[3]<=y+h)
  }else assert.equal(metrics.chord,null)
  await p.keyboard.press('Enter')
  await restored()
  await button(p,'Restart').click()
  await ready()
  await p.getByRole('link',{name:'Study'}).click()
  assert.equal(p.url(),url('index.html'))
}

async function review(p,next){
  const project=JSON.parse(readFileSync(join(root,'files',next?'next.json':'application.json')))
  const select=p.locator('select[aria-label=Application]')
  await select.waitFor()
  assert.equal(await select.locator('option').count(),next?2:1)
  for(const history of project.applications){
    const {brief}=history.reviews.find(r=>r.id===history.current)
    await select.selectOption(brief.id)
    const view=p.frameLocator('iframe').first()
    await view.getByText(brief.title,{exact:true}).first().waitFor()
    await view.getByText(brief.request,{exact:true}).first().waitFor()
    assert.equal(await p.locator('select[aria-label="Revision history"]').inputValue(),history.current)
    console.log('review',brief.title,history.current)
  }
}

for(const width of [1344,390]){
  const browser=await chromium.launch({args:['--single-process','--no-zygote','--disable-gpu',
    '--disable-background-networking'],executablePath:process.env.CHROMIUM_PATH})
  try{
    const p=await browser.newPage({offline:true,viewport:{width,height:826}})
    p.setDefaultTimeout(5000)
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('request',r=>{if(/^https?:/.test(r.url())) errors.push(r.url())})
    await p.goto(url('index.html'))
    const links=await p.locator('a').evaluateAll(a=>a.map(el=>[el.getAttribute('href'),el.hasAttribute('download')]))
    assert.equal(new Set(links.map(([href])=>href)).size,16)
    for(const [href,download] of links){
      console.log(width,href)
      const link=p.locator('a[href="'+href+'"]'+(download?'[download]':':not([download])')).first()
      const [file,hash]=href.split('#')
      const bytes=readFileSync(join(root,file))
      if(download){
        const result=Promise.race([p.waitForEvent('download'),p.waitForURL(url(file))])
        await link.click()
        const d=await result
        if(d) assert.deepEqual(readFileSync(await d.path()),bytes)
        else {
          console.log('Opened inline',href)
          assert.deepEqual(JSON.parse(await p.locator('body').innerText()),JSON.parse(bytes))
          await p.goto(url('index.html'))
        }
      }else{
        const target=url(file)+(hash?'#'+hash:'')
        await Promise.all([p.waitForURL(target),link.click()])
        if(file.startsWith('try-')) await trial(p,file.slice(4,-5),width)
        else if(hash) await p.getByText('Import JSON',{exact:true}).first().waitFor()
        else if(file.startsWith('world/')) await p.getByText('How Multiverse works',{exact:true}).first().waitFor()
        else if(file.startsWith('files/')) assert.ok((await p.locator('body').innerText()).trim().length>100)
        else await review(p,file.startsWith('next/'))
        if(p.url()!==url('index.html')) await p.goto(url('index.html'))
      }
    }
    assert.deepEqual(errors,[])
    console.log(width,browser.version(),links.length,'links passed')
  }finally{await browser.close()}
}
