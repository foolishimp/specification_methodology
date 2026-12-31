// Pixel deltas carry no device identity. Keep fine scrolling and its momentum
// together, with an explicit override for ambiguous mice and trackpads.
export function wheelIntent(e,preference,burst){
  if(e.ctrlKey)return 'pinch'
  if(e.shiftKey||e.deltaX)return 'pan'
  if(preference!=='auto')return preference==='mouse'?'zoom':'pan'
  if(e.deltaMode)return 'zoom'
  const d=Math.abs(e.deltaY)
  return burst?.fine||d<100||(d%50!==0&&d%120!==0)?'pan':'zoom'
}
export function bindCanvas(el,handlers,host=window){
  let last,native,wheel
  const off=[]
  function listen(target,name,fn){
    target.addEventListener(name,fn,{passive:false,capture:true})
    off.push(()=>target.removeEventListener(name,fn,{capture:true}))
  }
  function pointer(e){
    const r=el.getBoundingClientRect()
    const x=e.clientX-r.left,y=e.clientY-r.top
    if(x>=0&&x<=r.width&&y>=0&&y<=r.height&&(e.clientX||e.clientY))
      last={x:x-r.width/2,y:y-r.height/2}
    return last??{x:0,y:0}
  }
  const reset=()=>{native=wheel=null;handlers.current.cancel()}
  listen(host,'blur',e=>{if(e.target===host)reset()})
  listen(host,'pagehide',reset)
  listen(el,'pointermove',pointer)
  listen(el,'pointerdown',e=>{pointer(e);wheel=null})
  for(const name of ['mousedown','auxclick'])listen(el,name,e=>{
    if(e.button===1){e.preventDefault();e.stopPropagation()}
  })
  listen(el,'wheel',e=>{
    if(e.metaKey||e.altKey)return
    e.preventDefault()
    const h=handlers.current
    if(native||h.busy())return
    // Use input timestamps rather than render completion or animation duration.
    if(!wheel||e.timeStamp-wheel.time>700||wheel.preference!==h.preference)
      wheel={preference:h.preference}
    const kind=wheelIntent(e,h.preference,wheel)
    if(kind!==wheel.kind)wheel={preference:h.preference,kind}
    wheel.time=e.timeStamp
    wheel.fine=kind==='pan'&&!e.shiftKey
    h.wheel(e,pointer(e),kind,wheel)
  })
  for(const name of ['gesturestart','gesturechange','gestureend'])listen(el,name,e=>{
    e.preventDefault()
    if(handlers.current.busy()){native=null;return}
    if(name==='gestureend'){native=null;return}
    const p=pointer(e),scale=Number.isFinite(e.scale)&&e.scale>0?e.scale:1
    if(name==='gesturestart'){
      wheel=null
      native={p,scale,g:{}}
    }else if(native){
      handlers.current.pinch(native.p,p,scale/native.scale,native.g)
      native.p=p
      native.scale=scale
    }
  })
  return ()=>off.forEach(fn=>fn())
}

const scrollKey='multiverse.navigation.study4.scroll'
const validMode=value=>['auto','mouse','trackpad'].includes(value)
export function scrollPreference(value,host=globalThis){
  const setting=validMode(value)?value:'auto'
  try{
    if(value===undefined){
      const saved=host.localStorage.getItem(scrollKey)
      return validMode(saved)?saved:'auto'
    }
    host.localStorage.setItem(scrollKey,setting)
  }catch{
    // File origins may deny storage. App state still spans List and Map.
  }
  return setting
}

export function wheelFactor(pixels,kind,mode){
  // In Mouse mode bring a four-pixel roll to about 8%, tapering the
  // extra gain continuously to zero at a conventional 100-pixel step.
  const d=Math.abs(pixels)
  const boost=mode==='mouse'&&d<100 ? 110/(10+d) : 1
  const gain=kind==='pinch' ? .009 : .00235*boost
  return Math.exp(Math.max(-1.6,Math.min(1.6,-pixels*gain)))
}
