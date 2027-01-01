// Adapted from viewport-history/Surface. A flat keyed set of leaves lets
// the editable Board retain its camera and keyboard focus across tree edits.
import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {GripHorizontal,GripVertical} from 'lucide-react'
import {clamp,divider,resize} from './layout.mjs'

const grip=14,unit=10000
function measure(t,preview,path=''){
  if(typeof t==='string')return {id:t,name:t,w:315,h:225}
  const a=measure(t.a,preview,path+'a'),b=measure(t.b,preview,path+'b')
  const ratio=preview?.path===path?preview.ratio:t.ratio
  const side=t.axis==='x',axis=side?'w':'h',cross=side?'h':'w',share=ratio/unit
  return {path,side,ratio,a,b,name:a.name+' + '+b.name,
    [axis]:grip+Math.ceil(Math.max(a[axis]/share,b[axis]/(1-share))),
    [cross]:Math.max(a[cross],b[cross])}
}

export function Panes({tree,setTree,active,activate,children}){
  const surface=useRef(null),gesture=useRef(null),restore=useRef(null)
  const [size,setSize]=useState(null),[preview,show]=useState(null)
  const root=measure(tree,preview)
  useLayoutEffect(()=>{
    const el=surface.current
    const measure=()=>{if(el.clientWidth&&el.clientHeight)setSize({w:el.clientWidth,h:el.clientHeight})}
    measure()
    const observer=new ResizeObserver(measure)
    observer.observe(el)
    return ()=>observer.disconnect()
  },[])
  useLayoutEffect(()=>{
    if(!gesture.current)surface.current.querySelector('[data-active="true"]')?.scrollIntoView({block:'nearest',inline:'nearest'})
  },[size])
  useLayoutEffect(()=>{
    const g=gesture.current
    if(restore.current){
      const {scroll,before}=restore.current
      surface.current[scroll]=before
      restore.current=null
    }
    if(!g||!preview)return
    if(g.key)g.bar.scrollIntoView({block:'nearest',inline:'nearest'})
    else surface.current[g.scroll]+=g.bar.getBoundingClientRect()[g.edge]-g.origin-g.delta
  },[preview])
  function finish(commit){
    const g=gesture.current
    if(!g)return
    gesture.current=null
    if(!g.key&&g.bar.hasPointerCapture(g.pointer))g.bar.releasePointerCapture(g.pointer)
    show(null)
    if(!commit){if(g.delta!==undefined)restore.current=g;return}
    if(g.initial!==g.ratio)setTree(t=>t===g.tree?resize(t,g.path,g.ratio):t)
  }
  useLayoutEffect(()=>{if(gesture.current?.tree!==tree)finish(false)},[tree])
  useEffect(()=>{
    const cancel=()=>finish(false)
    const escape=e=>{
      if(gesture.current&&e.key==='Escape'){e.preventDefault();e.stopPropagation();cancel()}
    }
    window.addEventListener('keydown',escape,true)
    window.addEventListener('blur',cancel)
    return ()=>{window.removeEventListener('keydown',escape,true);window.removeEventListener('blur',cancel)}
  },[])
  function start(e,{side,path,ratio},length){
    if(gesture.current||!e.isPrimary||e.button!==0)return
    const bar=e.currentTarget
    e.preventDefault()
    bar.focus({preventScroll:true})
    bar.setPointerCapture(e.pointerId)
    const [coord,edge,scroll]=side?['clientX','left','scrollLeft']:['clientY','top','scrollTop']
    gesture.current={tree,path,bar,coord,edge,scroll,length,pointer:e.pointerId,initial:ratio,ratio,
      origin:bar.getBoundingClientRect()[edge],from:e[coord],before:surface.current[scroll]}
  }
  function move(e){
    const g=gesture.current
    if(g?.pointer!==e.pointerId)return
    g.ratio=clamp(g.initial+(e[g.coord]-g.from)*unit/g.length)
    g.delta=(g.ratio-g.initial)*g.length/unit
    show({path:g.path,ratio:g.ratio})
  }
  function keys(e,{side,path,ratio}){
    const bar=e.currentTarget
    const targets={Home:divider.min,End:divider.max,Enter:divider.centre}
    if(Object.hasOwn(targets,e.key)){
      e.preventDefault()
      if(!gesture.current)setTree(t=>resize(t,path,targets[e.key]))
      requestAnimationFrame(()=>bar.scrollIntoView({block:'nearest',inline:'nearest'}))
      return
    }
    const back=side?'ArrowLeft':'ArrowUp',forward=side?'ArrowRight':'ArrowDown'
    if(e.key!==back&&e.key!==forward)return
    e.preventDefault()
    if(!gesture.current&&!e.repeat)gesture.current={tree,path,bar,key:e.key,initial:ratio,ratio}
    const g=gesture.current
    if(g?.key!==e.key||g.bar!==bar)return
    g.ratio=clamp(g.ratio+(e.key===back?-divider.step:divider.step))
    show({path,ratio:g.ratio})
  }
  const tiles=[]
  function draw(node,left,top,width,height){
    const {id,a,b,ratio,side,path}=node
    if(id){
      tiles.push(<div className="pane-track" key={id} style={{left,top,width,height}}>
        {/* Use the splitter's current viewport. WebKit can keep an old
            container-unit limit until the first gesture after a split. */}
        <div className="pane" data-pane={id} data-active={active===id}
          style={{width:Math.min(width,size.w),height:Math.min(height,size.h)}}
          onFocusCapture={()=>activate(id)} onPointerDownCapture={()=>activate(id)}>
          {children(id)}
        </div>
      </div>)
      return
    }
    const length=(side?width:height)-grip,first=length*ratio/unit,second=length-first
    const x=left+(side?first:0),y=top+(side?0:first)
    draw(a,left,top,side?first:width,side?height:first)
    const label='Resize panes '+a.name+' and '+b.name
    tiles.push(<div className="divider" key={'split'+path} role="separator" tabIndex={0}
      data-path={path} data-dragging={preview?.path===path}
      style={{left:x,top:y,width:side?grip:width,height:side?height:grip}}
      aria-label={label} aria-orientation={side?'vertical':'horizontal'}
      aria-valuemin={divider.min/100} aria-valuemax={divider.max/100} aria-valuenow={ratio/100}
      title={label+' · Drag or use arrows · Double-click to centre · Esc to cancel'}
      onPointerDown={e=>start(e,node,length)} onPointerMove={move}
      onPointerUp={e=>{if(gesture.current?.pointer===e.pointerId){move(e);finish(true)}}}
      onPointerCancel={e=>{if(gesture.current?.pointer===e.pointerId)finish(false)}}
      onLostPointerCapture={e=>{if(gesture.current?.pointer===e.pointerId)finish(false)}}
      onDoubleClick={()=>setTree(t=>resize(t,path,divider.centre))}
      onKeyDown={e=>keys(e,node)}
      onKeyUp={e=>{if(gesture.current?.key===e.key&&gesture.current.bar===e.currentTarget)finish(true)}}
      onBlur={e=>{if(gesture.current?.key&&gesture.current.bar===e.currentTarget)finish(false)}}>
      {side?<GripVertical/>:<GripHorizontal/>}
    </div>)
    draw(b,x+(side?grip:0),y+(side?0:grip),side?second:width,side?height:second)
  }
  if(size)draw(root,0,0,root.id?size.w:Math.max(size.w,root.w),root.id?size.h:Math.max(size.h,root.h))
  return <div className="panes" data-split={!root.id} ref={surface} role="region" aria-label="Pane layout" tabIndex={0}>{tiles}</div>
}
