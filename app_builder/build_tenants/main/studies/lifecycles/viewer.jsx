import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowLeft, ArrowRight, CalendarDays, ChartNoAxesGantt, Check, ChevronDown, ChevronLeft, ChevronRight,
  CircleHelp, Clock3, FileCheck2, Flag, GitFork, Hourglass, Layers,
  List, Maximize, Minus, MoveHorizontal, Network, Pause, Play, Plus, Radio, ShieldCheck, SkipBack, SkipForward,
  StepBack, StepForward, TrendingUp, X, ReceiptText, CornerDownRight, ArrowUpRight, Target} from 'lucide-react'
import {cases,build,latest,close,fit,atTime,circuit,clock,dateValue,day,atDate,view,project,zoomAt,ticks,
  lanes,cycles,byId,service} from './model.mjs'

const records=cases.map(item=>({wait:build(item),cutoff:build({...item,policy:'cutoff'})}))
const icons={trade:ReceiptText,market:Radio,pnl:TrendingUp,risk:ShieldCheck,close:FileCheck2}
const tone=r=>r.id==='gate'&&!r.instant?'wait':r.lane
const phase=r=>r.decision==='excluded'?'Excluded':r.ready?(r.instant?'Event':'Complete'):r.missing.length?'Waiting':'In progress'
const amount=r=>r.ready?r.value:phase(r)
const duration=r=>r.until-r.start+' min'
const timeOf=r=>clock(r.start)+(r.instant?'':' – '+(r.ready?clock(r.end):'now'))
const titleOf=r=>(r.orderRef?r.orderRef+' · ':'')+r.label+' · '+timeOf(r)+' UTC · '+(r.output?r.output.ref+' · '+amount(r):phase(r))
const pct=x=>x*100+'%'
function IconButton({label,icon:Icon,...props}){
  return <button type="button" aria-label={label} title={label} {...props}><Icon size={16}/></button>
}
function Icon({row}){
  const Symbol=row.id==='gate'&&!row.instant?Hourglass:row.id==='bell'?Clock3:icons[row.lane]
  return <span className={'glyph '+tone(row)}><Symbol size={19}/></span>
}
function useSize(element){
  const [size,set]=useState({width:1024,height:350})
  useLayoutEffect(()=>{
    const observer=new ResizeObserver(([entry])=>set({width:entry.contentRect.width,height:entry.contentRect.height}))
    observer.observe(element.current)
    return ()=>observer.disconnect()
  },[])
  return size
}
function DragTrack({range,move,seek,children}){
  const ref=useRef(null),drag=useRef(null)
  const size=useSize(ref)
  useEffect(()=>{
    const area=ref.current
    const wheel=e=>{
      if(!e.deltaY&&!e.deltaX)return
      const rect=area.getBoundingClientRect(),at=(e.clientX-rect.left)/rect.width
      if(e.ctrlKey||e.metaKey){
        e.preventDefault()
        move(z=>zoomAt(z,Math.exp(Math.max(-1,Math.min(1,e.deltaY*.008))),at))
      }else{
        if(matchMedia('(max-width: 720px)').matches && !e.shiftKey && Math.abs(e.deltaY)>Math.abs(e.deltaX))return
        e.preventDefault()
        const delta=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode?16:1)
        move(z=>view(z.centre+delta*z.span/rect.width,z.span))
      }
    }
    area.addEventListener('wheel',wheel,{passive:false})
    return ()=>area.removeEventListener('wheel',wheel)
  },[])
  const pointerDown=e=>{
    if(e.button!==0||e.target.closest('button'))return
    const left=e.currentTarget.getBoundingClientRect().left
    drag.current={x:e.clientX,range,left,ruler:!!e.target.closest('.ruler')}
    e.currentTarget.setPointerCapture(e.pointerId)
    if(drag.current.ruler)seek(Math.round(range.centre+((e.clientX-left)/size.width-.5)*range.span))
  }
  const pointerMove=e=>{
    const d=drag.current
    if(!d)return
    if(d.ruler)seek(Math.round(d.range.centre+((e.clientX-d.left)/size.width-.5)*d.range.span))
    else move(view(d.range.centre+(d.x-e.clientX)*d.range.span/size.width,d.range.span))
  }
  return <div className="track" ref={ref} data-track="" data-range={range.centre+','+range.span}
    onPointerDown={pointerDown} onPointerMove={pointerMove} onLostPointerCapture={()=>drag.current=null}>
    {children(size.width)}
  </div>
}
function EventMark({row,range,width,active,choose,linked}){
  const start=project(row.start,range),end=project(row.until,range)
  if(end<0||start>1)return null
  const left=Math.max(0,start),space=(Math.min(1,end)-left)*width
  const point=row.instant
  const label=row.lane==='market'?row.value:row.label
  const color=tone(row)
  const text=row.id==='post'?(space>77?'EOD P&L':'EOD'):row.id==='gate'?(row.decision==='excluded'?'Missed':row.instant?'Ready':(space<30?'':(row.until-row.start)+'m')):amount(row)
  const compact=range.span>1500||width<500
  const fits=space>=Math.max(30,text.length*6.5+8)
  return <button className={'event '+color+(point?' dot':' block')+(active?' chosen':'')+(linked?' linked':'')+
    (compact?' compact':'')+(start<0?' clipped':'')+(row.ready?'':' pending')}
    aria-label={titleOf(row)} title={titleOf(row)} aria-pressed={active} data-event={row.id}
    onClick={()=>choose(row)} style={{left:pct(left),...(point?{}:{width:Math.max(9,space-2)})}}>
    {point?<><i/>{(!compact||active)&&<b className={left>.78?'reverse':''}>{label}</b>}</>:
      <>{fits&&<b>{text}</b>}{row.ready&&(space>115||(!fits&&space>=22))&&<Check size={14}/>}</>}
  </button>
}
function Timeline({range,move,rows,active,choose,cut,seek,focus}){
  const shown=rows.filter(r=>r.id!=='bell')
  const has=shown.some(r=>project(r.start,range)<=1&&project(r.until,range)>=0)
  const pan=f=>move(z=>view(z.centre+z.span*f,z.span))
  const calendar=useRef(null)
  const zoom=f=>move(z=>zoomAt(z,f,Math.max(0,Math.min(1,project((active.start+active.until)/2,z)))))
  return <>
    <div className="toolbar">
      <div className="date-tools">
        <IconButton label="Earlier" icon={ChevronLeft} onClick={()=>pan(-.45)}/>
        <label className="date" title="Jump to date"><CalendarDays size={15}/>{day(range.centre)}
          <input ref={calendar} type="date" aria-label="Jump to date" value={dateValue(range.centre)}
            onChange={e=>{if(e.target.value)move(view(atDate(e.target.value),range.span))}}/>
        </label>
        <IconButton label="Later" icon={ChevronRight} onClick={()=>pan(.45)}/>
      </div>
      <div className="legend"><span><i className="point-key"/>Event</span><span><i/>Work</span><span><i className="wait-key"/>Waiting</span></div>
      <div className="tools">
        <IconButton label="Zoom out" icon={Minus} onClick={()=>zoom(1.6)} disabled={range.span>=525600}/>
        <span className="zoom">{range.span<90?Math.round(range.span)+' min':range.span<1440?Number((range.span/60).toFixed(1))+' h':Math.round(range.span/1440)+' d'}</span>
        <IconButton label="Zoom in" icon={Plus} onClick={()=>zoom(1/1.6)} disabled={range.span<=15}/>
        <button className="fit" title="Restore the trading day" aria-label="Fit journey" onClick={()=>move(fit)}><Maximize size={14}/>Fit</button>
      </div>
    </div>
    <div className="chart">
      <div className="labels">
        <div className="corner">Activity <span>UTC</span></div>
        {lanes.map(([id,title,detail])=><div className={'lane '+(active.lane===id?'on':'')} key={id}>
          <Icon row={{id,lane:id}}/><div><strong>{title}</strong><small>{detail}</small></div>
        </div>)}
      </div>
      <DragTrack range={range} move={move} seek={seek}>{width=>{
        const marks=ticks(range,width),pos=t=>pct(project(t,range)),cursor=project(cut,range),deadline=project(close,range)
        return <>
          <div className="ruler" title="Click or drag to set the replay time">
            {marks.map(({t,label})=>Math.min(project(t,range),1-project(t,range))*width>21&&Math.abs(project(t,range)-deadline)*width>51&&
              <span style={{left:pos(t)}} key={t}>{label}</span>)}
          </div>
          {marks.map(({t})=><div className="gridline" key={t} style={{left:pos(t)}}/>)}
          {deadline>=0&&deadline<=1&&<div className={'deadline '+(active.id==='bell'?'selected-flag':'')} style={{left:pos(close)}}>
            <button className={deadline>.89?'pin-right':deadline<.1?'pin-left':''} onClick={()=>seek(close,'gate')} aria-label="Go to 17:00 close">
              <Flag size={11}/>17:00<span> close</span></button></div>}
          {lanes.map(([id,name])=>{
            const entries=shown.filter(r=>r.lane===id&&project(r.start,range)<=1&&project(r.until,range)>=0)
            const grouped=entries.length&&width/range.span<.15
            return <div key={id} className={'row '+(active.lane===id?'on':'')}>
              {grouped?<button className={'aggregate '+id}
                style={{left:pct(Math.max(.12,Math.min(.88,project(entries[0].start,range))))}}
                onClick={()=>move(fit)} aria-label={'Fit '+entries.length+' items in '+name}>
                <ChartNoAxesGantt size={14}/>{entries.length} {entries.length===1?'item':'items'}</button>:
                entries.map(r=><EventMark key={r.id} row={r} range={range} width={width} choose={choose} active={active===r}
                  linked={active.needs.includes(r.id)||r.needs.includes(active.id)}/>)}
            </div>
          })}
          {cursor>=0&&cursor<=1&&<div className="playhead" style={{left:pos(cut)}}><i/></div>}
          {cursor<1&&<div className="later" style={{left:pct(Math.max(0,cursor))}}/>}
          {!has&&<div className="empty"><strong>No recorded work in view</strong><button onClick={focus}><Target size={15}/>Find selection</button></div>}
        </>
      }}</DragTrack>
    </div>
    <div className="foot"><span><MoveHorizontal size={15}/>Drag or scroll through time</span><span className="hint">Click the ruler to replay from a point</span>
      <button onClick={focus}><Target size={14}/>Find selection</button>
    </div>
  </>
}

function Systems({rows,cycle,active,choose,cut,playing}){
  const {nodes,edges}=circuit(rows,cycle)
  const map=useRef(null)
  const {width:w,height:h}=useSize(map)
  const wide=cycle===3,pad=24,nw=Math.min(224,(w-pad*2)/(wide?5.25:3.8)),nh=107
  const dx=wide?(w-pad*2-nw)/3:Math.min(475,w-nw-2*pad)
  const xy=row=>{
    const col={trade:0,market:0,pnl:1,risk:1,close:2}[row.lane]
    const y=wide?({trade:.18,market:.5,pnl:.18,risk:.5,close:.5}[row.lane]):(['trade','pnl'].includes(row.lane)?.28:.72)
    return {x:(wide?pad:(w-dx-nw)/2)+dx*(row.id==='bell'?0:row.id==='post'?3:col),
      y:(row.id==='bell'?.82:y)*h-nh/2}
  }
  const routes=edges.map(({from,to,delivered})=>{
    const a=xy(from),b=xy(to),start=a.x+nw,end=b.x
    const direct=active===from||active===to
    const top=a.y+nh*.67
    // Keep the clock's object below both calculators until it reaches the controller.
    const bend=from.id==='bell'?pad+dx+nw+6:start
    const port=to.id==='gate'?[...to.needs.filter(id=>id!=='bell'),'bell']:to.needs
    const bottom=b.y+nh/2+(port.indexOf(from.id)-(port.length-1)/2)*24
    const spread=(end-bend)*.51
    const path='M'+start+' '+top+' H'+bend+' C'+(bend+spread)+' '+top+' '+(end-spread)+' '+bottom+' '+(end-6)+' '+bottom
    const arrival=delivered&&Math.max(from.end,to.start)
    return {from,to,delivered,direct,path,start,end,top,bottom,x:(bend+end-6)/2,y:(top+bottom)/2,arrival}
  })
  useLayoutEffect(()=>{
    const node=map.current.querySelector('.picked')
    if(node){
      const parent=map.current.parentElement, left=node.offsetLeft
      if(left<parent.scrollLeft||left+node.offsetWidth>parent.scrollLeft+parent.clientWidth)
        parent.scrollLeft=left-(parent.clientWidth-node.offsetWidth)/2
    }
  },[active.id,w])
  return <>
    <div className="toolbar system-head">
      <span className="flow-title"><GitFork size={17}/>Object flow<span>/</span>{cycles[cycle]}</span>
      <div className="key"><i/>Delivered <i className="dash"/>Awaiting or excluded</div>
    </div>
    <div className="overflow"><div className="graph" ref={map} aria-label="Systems and the objects they exchange">
      <svg width={w} height={h} aria-hidden="true">
        {routes.map(({from,to,delivered,direct,path,start,end,top,bottom,arrival})=>{
          return <g key={from.id+to.id} className={'edge '+(direct?'direct ':'')+(delivered?'':'waiting')}>
            <path d={path} strokeWidth="2" fill="none"/>
            <circle cx={start} cy={top} r="3.5"/>
            <polygon points={[end-9,bottom-5,end,bottom,end-9,bottom+5].join(' ')}/>
            {playing&&arrival===cut&&<circle className="transfer" r="4" style={{offsetPath:'path("'+path+'")'}}/>}
          </g>
        })}
      </svg>
      {routes.filter(r=>r.direct).map(({from,to,delivered,x,y,arrival})=>{
        const label=from.ref+' · '+service(from)+' → '+service(to)+(delivered?' at '+clock(arrival)+' UTC':to.decision==='excluded'?' · excluded at cutoff':' · still pending')
        return <button key={from.id+to.id} className={'parcel '+(delivered?'':'in-flight')} style={{left:x,top:y}}
          title={label} aria-label={label} data-handoff={from.id+'-'+to.id}
          onClick={()=>choose(active===from?to:from,true)}>{from.ref}</button>
      })}
      {nodes.map(r=>{
        const {x,y}=xy(r)
        return <button key={r.id} className={'node '+tone(r)+(r===active?' picked':'')} data-event={r.id}
          style={{left:x,top:y,width:nw,height:nh}} onClick={()=>choose(r,true)} aria-pressed={r===active}
          aria-label={service(r)+' · '+titleOf(r)}>
          <span className="producer"><Icon row={r}/>{service(r)}</span>
          <span className="emitted"><b>{r.output?.ref??r.orderRef}</b><span>{amount(r)}</span></span>
          <small>{r.decision==='excluded'?<><Flag size={12}/>Cutoff missed at {clock(r.start)}</>:
            r.ready?<><Check size={12}/>{r.id==='r3'?'Received':'Output'} at {clock(r.end)}</>:
            <><Clock3 size={12}/>Started at {clock(r.start)}</>}</small>
        </button>
      })}
    </div></div>
    <div className="foot"><span><CornerDownRight size={15}/>Select an object on a line to follow its handoff.</span>
      <span className="hint">Select a system to inspect its work order</span></div>
  </>
}
function Inspector({row,rows,mode,choose,pivot,seek}){
  const before=row.needs.map(id=>byId(rows,id)).filter(Boolean)
  const after=rows.filter(r=>r.needs.includes(row.id))
  const waiting=row.missing.map(id=>byId(rows,id)?.label??'unavailable input').join(' and ')
  const explanation=row.decision==='excluded'?
    'Receipt by 17:00 was required. Missing at cutoff — '+waiting.toLowerCase()+'. A later receipt cannot reopen this close.':
    row.missing.length?'Waiting for '+waiting.toLowerCase()+'. The controller needs every required receipt before the ledger can start.':
    row.ready?(row.instant?row.order+' '+row.result:row.result):row.order+' The result is still pending.'
  function links(group,items){
    return <div className="relationships"><div className="small-label">{group}</div>
      <div>{items.length?items.map(r=><button key={r.id} className={'chip '+tone(r)}
        onClick={()=>choose(r)} title={titleOf(r)}>
        {r.ready?<i/>:<Hourglass size={13}/>}<b>{r.ref}</b>{r.label}<ArrowUpRight size={12}/>
      </button>):<span className="nothing">{group==='Inputs'?'Originating event':'No later work visible'}</span>}</div>
    </div>
  }
  return <section className="inspector" aria-label="Selection" data-inspect={row.id}>
    <div className="explanation">
      <div className="event-title"><Icon row={row}/><strong>{row.label}</strong>
        <span className="ref">{row.output?.ref??row.orderRef}</span>{!row.instant&&<span className={'elapsed '+tone(row)}>{duration(row)}</span>}
      </div>
      <div className="timestamps"><button title="Inspect at start" onClick={()=>seek(row.start,row.id)}>{clock(row.start)}</button>
        {!row.instant&&<><ArrowRight size={12}/>{row.ready?<button title="Inspect at finish" onClick={()=>seek(row.end,row.id)}>{clock(row.end)}</button>:'now'}</>}
        <span>UTC</span><span>·</span>{service(row)}</div>
      <p>{explanation}</p>
      {row.id==='r3'&&row.timing&&<p>Exposure at {clock(row.timing.effective)} · Computed {clock(row.timing.occurred)} · Recorded {clock(row.timing.recorded)} · Received {clock(row.end)} UTC</p>}
      {mode==='systems'&&row.orderRef&&<div className="order">Order {row.orderRef} <ArrowRight size={12}/>
        {row.decision==='excluded'?'No packet issued':row.output?'Output '+row.output.ref:'Awaiting '+row.ref}</div>}
    </div>
    <div className="links">{links('Inputs',before)}{links('Used by',after)}</div>
    <div className="action">
      <button className="cta" onClick={pivot}>{mode==='systems'?<ChartNoAxesGantt size={16}/>:<Network size={16}/>}
        {mode==='systems'?'Show on timeline':'Inspect systems'}<ArrowRight size={14}/>
      </button>
      {!row.instant&&<button className="at-start" onClick={()=>seek(row.start,row.id)}>
        <Clock3 size={14}/>Inspect at {clock(row.start)}</button>}
    </div>
  </section>
}

function ListView({rows,active,choose}){
  return <div className="list" role="region" aria-label="Recorded activity">
    {[...rows].sort((a,b)=>a.start-b.start).map(r=><button key={r.id} aria-pressed={active===r}
      onClick={()=>choose(r)} data-event={r.id} className="line">
      <span>{timeOf(r)}</span><Icon row={r}/><strong>{r.label}</strong>
      <span>{r.ref}</span><b>{amount(r)}</b><span>{phase(r)}</span>
    </button>)}
  </div>
}

function Help({dismiss}){
  const dialog=useRef(null)
  useEffect(()=>{dialog.current.showModal()},[])
  return <dialog ref={dialog} onClose={dismiss} aria-label="How to explore">
    <div className="event-title"><h2>Explore a trade</h2><IconButton label="Close help" icon={X} onClick={()=>dialog.current.close()}/></div>
    <p>Choose an event or a stretch of work. The timeline shows when it happened. Systems follows the same object through its producers and consumers. The event list gives the same record in text.</p>
    <p><b>As of</b> limits what is known. Click the ruler to change it. Select an input or a destination to follow a link. Back restores the previous visit.</p>
    <p><b>Close rule</b> changes which receipts qualify. Wait for both lets a late result open the packet. Receipt by 17:00 excludes it from the original close. Select the risk result to see when the controller received it.</p>
    <ul><li>Drag the chart or use ← and → to pan.</li><li>Use + and − to zoom, or pinch on a trackpad. Home fits the day.</li>
      <li>Use [ and ] to step, or Space to play and pause outside a control.</li><li>Use Escape to go back.</li></ul>
    <p>Offline study · All times are UTC. G7 uses the example quantity and eligible fixing. The other trades, work orders, risk and P&L rules and timing are illustrative. No trades are made or posted.</p>
  </dialog>
}

function pickAt(rows,t,id){
  if(id&&byId(rows,id))return byId(rows,id)
  if(t===close&&byId(rows,'gate'))return byId(rows,'gate')
  return rows.reduce((a,b)=>(b.ready?b.end:b.start)>=(a.ready?a.end:a.start)?b:a)
}
function App(){
  const [s,set]=useState({trade:0,policy:'wait',cut:latest,id:'gate',cycle:3,mode:'timeline',range:fit})
  const [trail,history]=useState([]),[playing,play]=useState(false),[help,show]=useState(false)
  const restore=useRef(null)
  const {mode,trade,cut,id,cycle,range}=s,run=records[trade][s.policy],item=cases[trade]
  const rows=atTime(run,cut),active=byId(rows,id)
  const move=update=>set(old=>({...old,range:typeof update==='function'?update(old.range):update}))
  const focus=()=>move(z=>view((active.start+active.until)/2,z.span))
  function visit(patch){
    play(false)
    const {event:focus,handoff}=document.activeElement?.dataset??{}
    history(old=>[...old.slice(-49),{s,focus,handoff,scroll:window.scrollY}])
    set({...s,...patch})
  }
  function back(){
    if(trail.length===0)return
    play(false)
    restore.current=trail.at(-1)
    set(restore.current.s)
    history(trail.slice(0,-1))
  }
  useLayoutEffect(()=>{
    const saved=restore.current
    if(!saved)return
    restore.current=null
    const node=document.querySelector(saved.handoff?'[data-handoff="'+saved.handoff+'"]':'[data-event="'+(saved.focus||saved.s.id)+'"]')
    node?.focus({preventScroll:true})
    window.scrollTo({top:saved.scroll,behavior:'instant'})
  },[s])
  function choose(row,keep=false){
    const context=keep&&circuit(rows,cycle).nodes.includes(row)
      ||active.needs.includes(row.id)&&circuit(rows,cycle).nodes.includes(row)
    const z=mode==='timeline'&&(project(row.until,range)<0||project(row.start,range)>1)?
      view((row.start+row.until)/2,range.span):range
    if(row===active&&range===z)return
    visit({id:row.id,cycle:context?cycle:row.cycle,range:z})
  }
  function changeMode(target){
    if(target===mode)return
    const hidden=project(active.until,range)<0||project(active.start,range)>1
    visit({mode:target,...(target==='timeline'&&hidden?{range:view((active.start+active.until)/2,range.span)}:{})})
  }
  function changeTrade(e){
    const trade=cases.findIndex(c=>c.id===e.target.value),t=Math.max(cut,records[trade][s.policy].stops[0])
    const row=pickAt(atTime(records[trade][s.policy],t),t,id)
    visit({trade,cut:t,id:row.id,cycle:row.cycle})
  }
  function seek(t,preferred){
    play(false)
    set(old=>{
      const r=records[old.trade][old.policy],cut=Math.min(latest,Math.max(r.stops[0],t))
      const row=pickAt(atTime(r,cut),cut,preferred)
      return {...old,cut,id:row.id,cycle:row.cycle}
    })
  }
  function step(dir){
    const target=dir===1?run.stops.find(t=>t>cut):run.stops.findLast(t=>t<cut)
    if(target==null)return
    seek(target)
    if(mode==='timeline'&&(project(target,range)<0||project(target,range)>1))move(z=>view(target,z.span))
  }
  function toggle(){
    if(!playing&&cut>=latest){
      seek(run.stops[0])
      if(mode==='timeline')move(fit)
    }
    play(!playing)
  }
  useEffect(()=>{
    if(!playing)return
    const handle=setTimeout(()=>{
      set(old=>{
        const run=records[old.trade][old.policy],next=run.stops.find(t=>t>old.cut)
        if(next==null)return old
        const cut=Math.min(next,old.cut+4),snapshot=atTime(run,cut)
        const row=pickAt(snapshot,cut,cut===next?null:old.id)
        const position=project(cut,old.range)
        return {...old,cut,cycle:row.cycle,id:row.id,range:position<0||position>1?view(cut,old.range.span):old.range}
      })
    },run.stops.includes(cut)?700:115)
    const pause=()=>{if(document.hidden)play(false)}
    document.addEventListener('visibilitychange',pause)
    return ()=>{clearTimeout(handle);document.removeEventListener('visibilitychange',pause)}
  },[playing,cut,run])
  useEffect(()=>{if(cut>=latest)play(false)},[cut])
  useEffect(()=>{
    function keys(e){
      if(help||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('select,input,textarea,dialog'))return
      let fn=({'[':()=>step(-1),']':()=>step(1),Escape:back,'?':()=>{play(false);show(true)}})[e.key]
      if(mode==='timeline')fn=fn||({ArrowLeft:()=>move(z=>view(z.centre-z.span/5,z.span)),ArrowRight:()=>move(z=>view(z.centre+z.span/5,z.span)),
        Home:()=>move(fit),'+':()=>move(z=>zoomAt(z,.65)),'=':()=>move(z=>zoomAt(z,.65)),'-':()=>move(z=>zoomAt(z,1.55))})[e.key]
      if(e.key===' '&&!e.target.closest('button'))fn=toggle
      if(typeof fn==='function'){e.preventDefault();fn()}
    }
    window.addEventListener('keydown',keys)
    return ()=>window.removeEventListener('keydown',keys)
  })
  return <>
    <header>
      <div className="brand"><span><Layers size={21}/></span>Multiverse<span className="slash">/</span><em>Play</em></div>
      <nav aria-label="View">{[['timeline','Timeline',ChartNoAxesGantt],['systems','Systems',Network],['list','Event list',List]].map(([key,name,Icon])=>
        <button key={key} aria-pressed={mode===key} aria-label={name} onClick={()=>changeMode(key)}><Icon size={16}/>{name}</button>)}</nav>
      <div className="help"><span><i/>Synthetic study</span><IconButton label="Help" icon={CircleHelp} onClick={()=>{play(false);show(true)}}/></div>
    </header>
    <main>
      <div className="heading">
        <div className="identity"><IconButton label="Back" icon={ArrowLeft} disabled={!trail.length} onClick={back}/>
          <div><div className="small-label">Trade lifecycle</div>
            <label className="picker"><strong>{item.id}</strong><b>{item.name}</b><ChevronDown size={17}/>
              <select aria-label="Trade" value={item.id} onChange={changeTrade}>{cases.map(c=><option key={c.id} value={c.id}>{c.id} · {c.name}</option>)}</select>
            </label>
          </div>
        </div>
        <div className="playback">
          <label className="policy">Close rule
            <select value={s.policy} onChange={e=>{
              const policy=e.target.value
              const row=pickAt(atTime(records[trade][policy],cut),cut,id==='post'?'gate':id)
              visit({policy,id:row.id,cycle:row.cycle})
            }}>
              <option value="wait">Wait for both</option>
              <option value="cutoff">Receipt by 17:00</option>
            </select>
          </label>
          {mode!=='timeline'&&<button className="jump" aria-label="Go to 17:00 close" onClick={()=>seek(close,'gate')}><Flag size={13}/>17:00 close</button>}
          <div className="time"><span>As of</span> {clock(cut)} <span>UTC</span></div>
          <div className="transport">
            <IconButton label="First event" icon={SkipBack} disabled={cut===run.stops[0]} onClick={()=>seek(run.stops[0])}/>
            <IconButton label="Previous event" icon={StepBack} disabled={cut===run.stops[0]} onClick={()=>step(-1)}/>
            <IconButton label={playing?'Pause':'Play'} icon={playing?Pause:Play} className="play" onClick={toggle}/>
            <IconButton label="Next event" icon={StepForward} disabled={cut===latest} onClick={()=>step(1)}/>
            <IconButton label="Latest" icon={SkipForward} disabled={cut===latest} onClick={()=>seek(latest)}/>
          </div>
        </div>
      </div>
      <section className="canvas" aria-label={mode==='systems'?'Systems view':mode==='timeline'?'Trade timeline':'Event list'}>
        {mode==='timeline'?<Timeline {...{range,move,rows,active,choose,cut,seek,focus}}/>:
          mode==='systems'?<Systems {...{cycle,rows,active,choose,cut,playing}}/>:<ListView {...{rows,active,choose}}/>}
      </section>
      <Inspector {...{row:active,rows,mode,choose,seek}} pivot={()=>changeMode(mode==='systems'?'timeline':'systems')}/>
      <div className="sr" aria-live="polite">{!playing&&item.id+' · '+clock(cut)+' UTC · '+active.label+' · '+amount(active)}</div>
    </main>
    {help&&<Help dismiss={()=>show(false)}/>}
  </>
}
createRoot(document.getElementById('app')).render(<App/>)
