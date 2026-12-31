import {writeFileSync} from 'node:fs'
import {join} from 'node:path'

const mode = process.env.MV_MODE
function control(order) {
  const native = Storage.prototype.key
  Storage.prototype.key = function(index) {
    if (this!==window.localStorage || !Number.isInteger(index) || index<0 || index>=this.length)
      return native.apply(this,arguments)
    const names = Array.from({length:this.length},(_,i)=>native.call(this,i))
    names.sort()
    if (order==='reverse') names.reverse()
    return names[index]
  }
}
export async function install(context,sample) {
  const order = mode==='split' ? (sample.phase==='native-key'?'reverse':'forward') : mode
  sample.order = order
  if (order!=='observe') await context.addInitScript(control,order)
}
export async function shelf({p,sample}) {
  sample.keys = await p.evaluate(()=>Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)))
  sample.cards = await p.locator('.pv-shelf .pv-catalogue-card small').allInnerTexts()
}
export async function capture({p,sample,digest},host) {
  sample.layout = await p.evaluate(geometry)
  const storage = await p.context().storageState({indexedDB:true})
  sample.catalog = host.shelf.catalog.map(m=>m.id)
  const filename = sample.id+'-'+sample.phase+'.json'
  writeFileSync(join(process.env.MV_PATH,filename),JSON.stringify({storage,host}),{flag:'wx',mode:0o600})
  console.log(sample.id,sample.phase,digest(host),sample.catalog)
}

function geometry() {
  const boxes = {}
  for (const selector of ['.pv-top','.pv-bar','.pv-route','[aria-label=Back]','[aria-label=Back] span',
      '[aria-label=Back] svg','.pv-key','.pv-kept','.pv-work','#project-map','.pv-geometry','.pv-inspector']) {
    const el = document.querySelector(selector)
    if (!el) continue
    const {x,y,width,height} = el.getBoundingClientRect()
    const {display,gridTemplateRows,rowGap,paddingTop,borderTopWidth,minHeight,lineHeight,transform} = getComputedStyle(el)
    boxes[selector] = {x,y,width,height,display,gridTemplateRows,rowGap,paddingTop,borderTopWidth,minHeight,lineHeight,transform}
  }
  return {width:innerWidth,height:innerHeight,boxes}
}
