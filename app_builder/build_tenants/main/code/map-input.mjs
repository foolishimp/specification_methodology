import {useLayoutEffect,useRef} from 'react'
import {wheelFactor,wheelIntent} from '../studies/navigation-calculus-5/input.mjs'
import {transform} from '../studies/navigation-calculus-5/geometry.mjs'
import policy from '../design/editor/controls.json' with {type:'json'}

// Some hosts accept absolute poses. Accumulate deltas arriving before
// React commits their next pose. Each commit installs a fresh closure.
export function magnifier(camera,bound,move,ratio=()=>1){
  return (p,q,factor)=>{
    const r=ratio()
    if(!r)return
    const point=({x,y})=>({x:x/r,y:y/r})
    camera=transform(camera,point(p),point(q),bound(camera.k*factor))
    move({x:camera.x,y:camera.y},camera.k)
  }
}

// One owner per map, independent of which element the browser hit inside
// the drawing. Use native, non-passive listeners so a pinch changes the
// camera exactly once. Ordinary page scrolling outside the map stays native.
export function useMapInput(ref,callbacks,enabled=true){
  const latest=useRef(callbacks)
  useLayoutEffect(()=>{latest.current=callbacks})
  useLayoutEffect(()=>{
    const el=ref.current
    if(!enabled||!el)return
    const doc=el.ownerDocument,host=doc.defaultView
    const off=[]
    let native,burst,last
    function listen(target,type,fn){
      target.addEventListener(type,fn,{capture:true,passive:false})
      off.push(()=>target.removeEventListener(type,fn,true))
    }
    const valid=e=>Number.isFinite(e.clientX)&&Number.isFinite(e.clientY)&&(e.clientX||e.clientY)
    function pointer(e){
      const r=el.getBoundingClientRect()
      // As in the atlas, keep the last local anchor past a pane edge.
      const x=e.clientX-r.left,y=e.clientY-r.top
      if(valid(e)&&x>=0&&x<=r.width&&y>=0&&y<=r.height)last={x:x-r.width/2,y:y-r.height/2}
      return last??{x:0,y:0}
    }
    function owns(e){
      if(e.composedPath().includes(el))return true
      // WebKit can target the document for the entire gesture. Resolve
      // once at the start, even if the fingers subsequently cross a grip.
      if(![host,doc,doc.documentElement,doc.body].includes(e.target))return false
      if(valid(e))return el.contains(doc.elementFromPoint(e.clientX,e.clientY))
      return el.matches(':hover')&&el.getClientRects().length>0
    }
    // A native pinch may echo a control-wheel over another pane or its
    // divider. Only the starting map installs this guard, only while held.
    function echo(e){
      if(e.ctrlKey&&!policy.rules.allowWheel.native){
        e.preventDefault()
        e.stopPropagation()
      }
    }
    const samples=['gesturechange','gestureend','gesturecancel']
    // WebKit continues to send the pinch to the original node, even
    // after a detail transition removes it from the window's event path.
    function detached(e){
      if(!e.composedPath().includes(host))gesture(e)
    }
    function release(){
      if(native)for(const type of samples)native.target.removeEventListener(type,detached,true)
      host.removeEventListener('wheel',echo,true)
      native=null
    }
    // A lone Shift switches the chosen pane. A chord or zoom consumes
    // that tap. WebKit may omit the modifier on gesture events.
    let shifting=false,tap=false
    function endShift(){
      if(shifting)latest.current.shift?.preview(false)
      shifting=tap=false
    }
    if(latest.current.shift){
      const consume=()=>{tap=false}
      for(const type of ['pointerdown','wheel','gesturestart'])listen(host,type,consume)
      listen(host,'keydown',e=>{
        if(e.key!=='Shift')return endShift()
        const h=latest.current
        if(e.repeat||shifting||e.altKey||e.ctrlKey||e.metaKey||native||h.busy?.()||!h.shift.owns(e.target))return
        shifting=tap=true
        h.shift.preview(true)
      })
      listen(host,'keyup',e=>{
        if(e.key!=='Shift')return
        if(tap)latest.current.shift.toggle()
        endShift()
      })
      listen(doc,'visibilitychange',endShift)
    }
    const scopeOf=(e,h)=>h.shift&&(shifting||e.shiftKey)?h.shift.other:h.scope
    const reset=()=>{release();endShift();burst=last=null;latest.current.cancel?.()}
    listen(host,'blur',e=>{if(e.target===host)reset()})
    listen(host,'pagehide',reset)
    listen(el,'pointermove',pointer)
    listen(el,'pointerdown',e=>{pointer(e);burst=null})
    for(const type of ['auxclick','mousedown'])listen(el,type,e=>{
      if(e.button===1&&latest.current.middle)e.preventDefault()
    })
    listen(el,'wheel',e=>{
      const h=latest.current
      if(e.metaKey||e.altKey||(!e.ctrlKey&&!h.wheel))return
      e.preventDefault()
      if(!policy.rules.allowWheel[native?'native':'idle']||h.busy?.())return
      const point=pointer(e),scope=scopeOf(e,h)
      if(!burst||e.timeStamp-burst.time>700||burst.preference!==h.preference||burst.scope!==scope)burst={}
      const kind=wheelIntent(e,'auto',burst)
      // A wheel can pause between detents while a reveal replaces the
      // element under a stationary cursor. Keep that occurrence for the
      // whole burst. Allow brief movement during continuous gestures.
      const travel=burst.point?Math.hypot(point.x-burst.point.x,point.y-burst.point.y):Infinity
      const held=kind===burst.kind&&((kind!=='pinch'&&travel===0)||
        (e.timeStamp-burst.time<180&&travel<10))
      const hit=held?burst.hit:h.target?.(point,e.target,scope)
      burst={time:e.timeStamp,preference:h.preference,fine:kind==='pan'&&!e.shiftKey,kind,hit,point,scope}
      if(kind==='pinch'){
        const unit=e.deltaMode===1?16:e.deltaMode===2?el.clientHeight:1
        h.pinch(point,point,wheelFactor(e.deltaY*unit,kind,h.preference),hit,scope)
      }else h.wheel(e,point,kind,hit,scope)
    })
    function gesture(e){
      const type=e.type
      if(type==='gesturestart'){
        release()
        if(!owns(e))return
      }else if(!native)return
      e.preventDefault()
      const h=latest.current
      if(type==='gesturecancel'||h.busy?.())return release()
      const validScale=Number.isFinite(e.scale)&&e.scale>0
      if(type==='gesturestart'){
        burst=null
        const point=pointer(e),scope=scopeOf(e,h)
        native={target:e.target,point,scale:validScale?e.scale:1,hit:h.target?.(point,e.target,scope),scope}
        for(const sample of samples)native.target.addEventListener(sample,detached,{capture:true,passive:false})
        host.addEventListener('wheel',echo,{capture:true,passive:false})
        return
      }
      // WebKit reports cumulative values. The last delta can arrive only
      // on release. A repeated or absent end reading adds no movement.
      const previous=native
      if(type==='gestureend'){
        release()
        if(!validScale||e.scale===previous.scale)return
      }
      if(!validScale)return
      const point=pointer(e)
      if(type==='gesturechange')native={...previous,point,scale:e.scale}
      h.pinch(previous.point,point,e.scale/previous.scale,previous.hit,previous.scope)
    }
    for(const type of ['gesturestart',...samples])listen(host,type,gesture)
    return ()=>{release();endShift();off.forEach(remove=>remove())}
  },[ref,enabled])
}
