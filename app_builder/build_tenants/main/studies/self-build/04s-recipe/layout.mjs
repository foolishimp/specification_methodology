// Detached fragment only. Use the archived page's styles without its scripts.
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const read = path => readFileSync(new URL(path,import.meta.url),'utf8')
const html = read('../../../dist/index.html')
assert.equal(createHash('sha256').update(html).digest('hex'),'9e98e7d284afcceb66416f5989803502b08d198bbbebb0dff17f734f554322e3')
const styles = [...html.matchAll(/<style[^>]*>[\s\S]*?<\/style>/g)].map(m=>m[0]).join('')
const rules = version => read('../'+version+'-recipe/compile.mjs').split('css += `')[1].split('`')[0]
// Check seed declarations and the vertical box model even on a host without Chromium.
for (const value of ['min-height:38px','padding:8px 14px','font-size:13px','line-height:1.4','padding-inline:10px'])
  assert(styles.includes(value),value)
assert(rules('04s').includes('padding-block:2px 14px'))
assert(rules('04s').includes('position:absolute;bottom:2px'))
assert(rules('04s').includes('12px/1 system-ui'))
for (const row of [16,Math.floor(13*1.4*64)/64]) {
  const seed=Math.max(38,2+8+row+8)
  const next=Math.max(38,2+2+row+14)
  const gap=next-2-2-12-(2+(next-2-16+row)/2)
  assert.equal(next,seed)
  assert(gap>=0)
  console.log({row,seed,next,gap})
}
if (process.argv.includes('--boxes')) process.exit(0)
const browser = await chromium.launch()
try {
  console.log(new Date().toISOString(),browser.version())
  const p = await browser.newPage()
  await p.route('**/*',r=>r.abort())
  await p.setContent('<!doctype html>'+styles+'<style id="patch"></style><div class="pv pv-open"><div class="pv-bar"><div class="pv-route"><button class="btn" aria-label="Back"><svg></svg><span>Back</span></button><button class="pv-plain">Overview</button></div></div><main class="pv-work"><div></div></main></div>')
  await p.evaluate(()=>document.fonts.ready)
  for (const width of [320,390,768,1344]) for (const theme of ['light','dark']) {
    await p.setViewportSize({width,height:850})
    const measure = (css='',label='')=>p.evaluate(({css,label,theme})=>{
      document.documentElement.dataset.theme=theme
      const el = s=>document.querySelector(s)
      el('#patch').textContent=css
      const b=el('.btn')
      b.focus()
      el('kbd')?.remove()
      b.removeAttribute('aria-keyshortcuts')
      if(label){
        b.setAttribute('aria-keyshortcuts','Alt+Shift+ArrowLeft')
        const k=document.createElement('kbd')
        k.className='pv-key'
        k.textContent=label
        b.append(k)
      }
      const rect=s=>el(s).getBoundingClientRect()
      const geometry=['.btn','.pv-plain','.pv-bar','.pv-work'].map(s=>{
        const {x,y,width,height}=rect(s)
        return [x,y,width,height]
      })
      const a=rect('.btn'), k=label && rect('kbd')
      return {geometry, fits:label && document.activeElement===b && k.width>0 && k.height>=12 &&
        k.left>=a.left+1 && k.right<=a.right-1 && k.bottom<=a.bottom-1 &&
        Math.max(rect('span').bottom,rect('svg').bottom)<=k.top && rect('svg').top>=a.top+1}
    },{css,label,theme})
    const seed=await measure()
    const old=await measure(rules('04r'),'⌥⇧←')
    const delta=old.geometry[2][3]-seed.geometry[2][3]
    console.log(width,theme,seed.geometry[0], '04r toolbar delta',delta)
    if(width===1344) assert.equal(delta,1.1875)
    for(const label of ['⌥⇧←','⌥⇧↑','⌥⇧→']){
      const next=await measure(rules('04s'),label)
      assert.deepEqual(next.geometry,seed.geometry)
      assert(next.fits,label)
    }
  }
  console.log('PASS',new Date().toISOString())
} finally { await browser.close() }
