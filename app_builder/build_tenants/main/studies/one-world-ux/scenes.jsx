import {useLayoutEffect,useRef,useState} from 'react'
import {ArrowRight, ArrowUpRight, Check, ChevronDown, CircleDot, Clock3, Diamond, FileSearch, Info, Minus, X} from 'lucide-react'
import {systemLayout} from '../one-world-play/system-layout.mjs'
import {clock,dates,human,inputName,label,roles,study} from './presentation.mjs'

function useMapWidth(visible){
  const ref=useRef(null),[width,setWidth]=useState(680)
  useLayoutEffect(()=>{
    if(!visible||!ref.current)return
    const obs=new ResizeObserver(([entry])=>setWidth(Math.floor(entry.contentRect.width)))
    obs.observe(ref.current)
    return ()=>obs.disconnect()
  },[visible])
  return [ref,width]
}
function select(pane,choose,id,event){
  choose(()=>study.act({type:'select',pane:pane.id,selection:id,focus:pane.id+'-detail'}),event)
}

function InputUse({inputs}){
  return <table className="input-use">
    <caption>Inputs at this decision</caption>
    <thead><tr><th scope="col">Input</th>{['Required','Available','Admitted','Used'].map(name=><th scope="col" key={name}>{name}</th>)}</tr></thead>
    <tbody>{Object.entries(inputs).map(([key,value])=><tr key={key}>
      <th scope="row">{inputName(key)}</th>
      {['required','available','admitted','consumed'].map(field=><td key={field}>
        <span className={value[field]?'yes':field==='consumed'?'unused':'no'}>
          {value[field]?<Check/>:field==='consumed'?<Minus/>:<X/>}
          <span className="sr">{value[field]?'Yes':field==='consumed'?'Unused':'No'}</span>
        </span>
      </td>)}
    </tr>)}</tbody>
  </table>
}

function Inspector({shown,pane,choose,letter}){
  const {id,place}=pane,q=place.question
  const selected=shown.nodes.find(n=>n.id===place.selection)
  const canFollow=pane.answer?.relations?.some(r=>r.type==='producer')
  const title=selected?label(selected):place.path.length||q.position===null?
    human(shown.systems?.nodes.find(n=>n.id===place.selection)?.label??place.selection):'No event selected'
  return <section className="inspector" aria-label={'Selected evidence '+letter}>
    <div className="detail-title">
      <div className="kicker"><FileSearch/>Evidence</div>
      <h3 id={id+'-detail'} aria-live="polite" tabIndex="-1">{title}</h3>
      {selected&&<span className="actor">{selected.actor}</span>}
    </div>
    {!!place.path.length&&<p className="path">{place.path.map(e=>human(e.from)+' → '+human(e.to)).join(' / ')}</p>}
    {selected?<div className="moments">
      {[['Occurred',selected.at],['Effective',selected.effective],['Known',selected.known]].map(([name,t])=>t!=null&&
        <div key={name}><span>{name}</span><strong>{clock(t)}</strong></div>)}
    </div>:<p>{place.path.length?'Follow a relationship or use Back to retrace your route.':q.position===null?
      'Explore a catalogue relationship in Systems.':'Choose a recorded event to inspect the evidence available here.'}</p>}
    {selected?.inputs&&<><InputUse inputs={selected.inputs}/>
      <div className="input-key"><span><Check/>Yes</span><span><X/>No</span><span><Minus/>Unused</span></div></>}
    {shown.diagnosis.durations&&<div>
      <h4>Supported elapsed time</h4>
      <div className="moments">{shown.diagnosis.durations.map((n,i)=>
        <div key={i}><span>{['Calculation','Recording','Delivery'][i]}</span><strong>{n} min</strong></div>)}</div>
    </div>}
    {q.role!=='record'&&q.position!==null&&<p className="limit"><Info/>Only evidence available to the {roles[q.role].replace('Controller','controller').replace('Risk desk','risk desk')} at this time is shown. Private work and its cause are hidden.</p>}
    {shown.gaps.map((g,i)=><p className="limit" key={i}><Info/>{g.message}</p>)}
    {!canFollow&&q.role!=='record'&&<p className="guidance">Choose <b>Record inspector</b> under Read as to trace producers and compare trials.</p>}
    <button className="follow" id={id+'-producer'} disabled={!canFollow} onClick={e=>choose(()=>study.producer(id),e)}>
      Follow producer<ArrowUpRight/>
    </button>
    <details>
      <summary>Ordered evidence and exact identities<ChevronDown/></summary>
      <p>{place.path.length?'Followed path':'Direct visit'} · {dates(shown.position.through)}</p>
      {selected&&<p>Source {selected.source??'not supplied'} · evidence {selected.id} · clock {selected.clock??'unmapped'}</p>}
      <pre>{shown.text}</pre>
    </details>
  </section>
}

function EventMark({pane,choose,mark}){
  const {node,x,y,w}=mark,selected=pane.place.selection===node.id
  const activate=e=>select(pane,choose,node.id,e)
  return <g id={pane.id+'-event-'+node.id} role="button" tabIndex="0" aria-pressed={selected} aria-controls={pane.id+'-detail'}
    aria-label={`${label(node)}, ${clock(node.at)}, ${node.actor}`} className={'event'+(selected?' selected':'')}
    onClick={activate} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate(e)}}}>
    <title>{label(node)} · {node.local} · {node.reader}</title>
    <rect className="mark" x={x-14} y={y-15} width={w} height="30" rx="7"/>
    {node.kind==='decision'?<path className="decision" d={`M${x} ${y-6}l6 6-6 6-6-6Z`}/>:
      <circle cx={x} cy={y} r="4.5"/>}
    <text x={x+12} y={y+4.4}>{label(node)}</text>
  </g>
}

// Lay out permitted events in time order. Events at one instant share x and
// stack vertically. A link must terminate on a visible mark at both ends.
function timelineLayout(rows,shown,width,zoom){
  const cursor=shown.position.through
  const times=shown.nodes.map(n=>n.at)
  const start=Math.min(...times,cursor)-3,end=Math.max(...times,cursor)+2
  const compact=width<520,heading=compact?28:0
  const w=Math.max(compact?270:518,width*zoom),left=compact?33:134,right=w-160
  const x=t=>left+(t-start)/(end-start)*(right-left)
  const marks=new Map(),lanes=[]
  let top=48
  for(const row of rows){
    const ends=[]
    for(const id of row.eventIds){
      const node=shown.nodes.find(n=>n.id===id)
      if(!node)continue
      const at=x(node.at),size=Math.max(104,Math.ceil(label(node).length*6.65+35))
      let rank=0
      while(ends[rank]>at-18)rank++
      ends[rank]=at+size
      marks.set(id,{x:at,y:top+heading+36+rank*48,node,w:size})
    }
    const height=Math.max(1,ends.length)*48+24+heading
    lanes.push({...row,top,height})
    top+=height
  }
  // Always label the active instant. Drop nearby scale ticks instead of overprinting them.
  const ticks=[cursor]
  for(const t of [1320,...times,start,end]){
    if(t>=start&&t<=end&&ticks.every(existing=>Math.abs(x(t)-x(existing))>64))ticks.push(t)
  }
  return {w,h:top,lanes,marks,ticks,x,cursor,compact}
}
function connector(a,b){
  const direction=b.y>a.y?1:-1
  if(b.x-a.x>a.w+24){
    const from=a.x+a.w-14,to=b.x-17,mid=(from+to)/2
    return `M${from} ${a.y}C${mid} ${a.y} ${mid} ${b.y} ${to} ${b.y}`
  }
  const y1=a.y+direction*15,y2=b.y-direction*18
  if(Math.abs(y1-y2)<45)return `M${a.x} ${y1}L${b.x} ${y2}`
  const rail=Math.min(a.x,b.x)-24
  return `M${a.x} ${y1}C${rail} ${y1} ${rail} ${y2} ${b.x} ${y2}`
}
function Timeline({shown,pane,choose}){
  const owner=pane.place.perspective==='responsibility'
  const rows=owner?shown.responsibility.map(g=>({id:g.ownerId??g.status,label:g.owner??'Owner unavailable',eventIds:g.eventIds})):shown.businessLanes
  const [ref,width]=useMapWidth(rows.some(r=>r.eventIds.length))
  const zoom=pane.place.viewport.zoom
  const {w,h,lanes,marks,ticks,x,cursor,compact}=timelineLayout(rows,shown,width,zoom)
  const selected=marks.get(pane.place.selection)
  useLayoutEffect(()=>{
    if(ref.current)ref.current.scrollLeft=Math.max(0,x(cursor)-width/2)
  },[cursor,width,zoom])
  useLayoutEffect(()=>{
    const el=ref.current
    if(!el||!selected)return
    if(selected.x<el.scrollLeft+16||selected.x+selected.w>el.scrollLeft+width)el.scrollLeft=selected.x-width/3
  },[pane.place.selection])
  if(!marks.size)return <div className="empty"><Clock3/><h3>No events at this position</h3>
    <p>{cursor==null?'Use Systems to inspect this static catalogue.':'Choose another time or reader to check the available record.'}</p></div>
  return <>
    <div ref={ref} className="map-scroll" role="region" tabIndex="0" aria-label="Chronological evidence map. Scroll horizontally to explore.">
      <svg className="timeline" width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="group"
        aria-label={`${owner?'Responsibility groups':'Business lanes'}, ${shown.nodes.length} permitted events. ${pane.place.camera} camera.`}>
        <defs><marker id={pane.id+'arrow'} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0 0L6 3L0 6" className="arrow"/>
        </marker></defs>
        {!compact&&<text className="axis-label" x="16" y="29">New York</text>}
        {lanes.map((lane,i)=><g key={lane.id}>
          <rect x="0" y={lane.top} width={w} height={lane.height} className={i%2?'band alt':'band'}/>
          <path d={`M0 ${lane.top}H${w}`} className="grid"/>
          {!compact&&<>
            <text className="lane" x="16" y={lane.top+lane.height/2+(lane.mode?-5:4)}>{lane.label}</text>
            {lane.mode&&<text className="mode" x="16" y={lane.top+lane.height/2+14}>{lane.mode}</text>}
          </>}
        </g>)}
        {ticks.map(t=><g key={t} className={t===cursor?'cursor':'tick'}>
          <line x1={x(t)} x2={x(t)} y1="39" y2={h}/>
          {t===cursor&&<><rect x={x(t)-27} y="10" width="54" height="27" rx="7"/>
            <path d={`M${x(t)-5} 36h10l-5 6z`}/></>}
          <text x={x(t)} y="28" textAnchor="middle">{clock(t)}</text>
        </g>)}
        {shown.edges.map((edge,i)=>{
          const a=marks.get(edge.from),b=marks.get(edge.to)
          return a&&b&&<path key={i} d={connector(a,b)} className="link" markerEnd={`url(#${pane.id}arrow)`}/>
        })}
        {compact&&lanes.map((lane,i)=><g key={lane.id}>
          <rect className={i%2?'band alt':'band'} x="2" width="156" y={lane.top+1} height="29"/>
          <text className="lane" x="16" y={lane.top+23}>{lane.label}</text>
          {lane.mode&&<text className="mode" x={w-16} textAnchor="end" y={lane.top+23}>{lane.mode}</text>}
        </g>)}
        {[...marks].map(([id,mark])=><EventMark key={id} mark={mark} pane={pane} choose={choose}/>)}
      </svg>
    </div>
    <div className="map-key">
      <span><CircleDot/>Event</span><span><Diamond/>Decision</span><span><ArrowRight/>Supported cause</span>
      <span><i/>Active time</span>
    </div>
  </>
}

function route(a,b){
  const dy=b.y-a.y
  if(Math.abs(dy)<70){
    const right=b.x>a.x,sign=right?1:-1
    const start=right?a.x+a.width:a.x,end=right?b.x:b.x+b.width
    if(Math.abs(a.index-b.index)===1)return `M${start} ${a.y+31}C${start+16*sign} ${a.y+31} ${end-16*sign} ${b.y+31} ${end} ${b.y+31}`
  }
  const start=a.x+a.width/2,end=b.x+b.width/2
  const y1=a.y+(dy<0?0:a.height),y2=b.y+(dy<0?b.height:0)
  const rail=(y1+y2)/2
  if(Math.abs(a.index-b.index)===2&&Math.abs(dy)<70){
    const y=Math.min(a.y,b.y)-26
    return `M${start} ${a.y}V${y}H${end}V${b.y}`
  }
  if(Math.abs(dy)>168){
    // Go around intervening rows and approach the target face from outside.
    const direction=Math.sign(dy)
    const rowGap=n=>34+Math.floor((n.y-34)/122)*122
    const exit=rowGap(a)+(direction>0?104:-18)
    const entry=rowGap(b)+(direction>0?-18:104)
    return `M${start} ${y1}V${exit}H10V${entry}H${end}V${y2}`
  }
  return `M${start} ${y1}C${start} ${rail} ${end} ${rail} ${end} ${y2}`
}
function Systems({shown,pane,choose,textOnly=false}){
  const system=shown.systems,current=system?.current??system?.anchor
  const iso=pane.place.camera==='isometric',zoom=pane.place.viewport.zoom
  const visible=new Set([...(system?.path??[]),current,...(system?.edges??[])
    .filter(e=>e.from===current||e.to===current).flatMap(e=>[e.from,e.to])])
  const nodes=(system?.geometry.nodes??[]).filter(n=>visible.has(n.id))
  const [ref,width]=useMapWidth(!textOnly&&nodes.length>0)
  const layout=systemLayout(nodes,width,iso),positions=new Map(layout.nodes.map(n=>[n.id,n]))
  const edges=(system?.geometry.edges??[]).filter(e=>positions.has(e.from)&&positions.has(e.to))
  const name=id=>human(system.nodes.find(n=>n.id===id)?.label??id)
  useLayoutEffect(()=>{
    const el=ref.current,n=positions.get(current)
    if(el&&n)el.scrollLeft=zoom>1?Math.max(0,(n.x+n.width/2)*zoom-width/2):0
  },[current,width,zoom])
  if(!nodes.length)return <div className="empty">
    <h3>No permitted system path here</h3>
    <p>Select evidence in Journey or choose Record inspector under Read as.</p>
  </div>
  function follow(edge,event){
    if(pane.place.selection!==edge.from){
      study.act({type:'follow',pane:pane.id,edge:{id:'entry',from:pane.place.selection,to:edge.from,type:'inspection'},focus:event.currentTarget.id})
    }
    study.follow(pane.id,{...edge,id:edge.from+'-'+edge.type+'-'+edge.to})
  }
  const outgoing=system.edges.filter(e=>e.from===current)
  return <>
    <div className="relationship-controls">
      <p id={pane.id+'-route'} tabIndex="-1">From <strong>{name(current)}</strong></p>
      {outgoing.map((edge,i)=><button key={i} id={pane.id+'-edge-'+i}
        onClick={e=>choose(()=>follow(edge,e),e)}>{edge.label} → {name(edge.to)}</button>)}
      {!outgoing.length&&<span>End of this path. Back returns to the previous step.</span>}
    </div>
    {!textOnly&&<div ref={ref} className="map-scroll systems-scroll" role="region" tabIndex="0" aria-label="Systems map">
      <svg className="systems-map" viewBox={`0 0 ${layout.width} ${layout.height}`}
        width={layout.width*zoom} height={layout.height*zoom}
        role="img" aria-label={`Systems neighbourhood, ${nodes.length} permitted nodes. Relationships listed below.`}>
        <defs><marker id={pane.id+'systemArrow'} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0 0L7 3.5L0 7" className="arrow"/>
        </marker></defs>
        {nodes.map(n=>{
          const a=positions.get(n.id),f=a.face,d=f*.577
          const title=a.index+'. '+name(n.id)
          return <g key={n.id} className={'system-node'+(n.id===current?' current':'')}>
            <title>{name(n.id)} · {n.id}</title>
            {iso&&<>
              <path d={`M${a.x} ${a.y}l${f} ${-d}h${a.width}l${-f} ${d}z`} className="top"/>
              <path d={`M${a.x+a.width} ${a.y}l${f} ${-d}v${a.height}l${-f} ${d}z`} className="side"/>
            </>}
            <rect x={a.x} y={a.y} width={a.width} height={a.height} rx={iso?1:8}/>
            <text x={a.x+12} y={a.y+25} className="node-title" fontSize={Math.min(13/Math.min(1,zoom),(a.width-24)*1.82/title.length)}>{title}</text>
            <text x={a.x+12} y={a.y+45} fontSize={Math.min(12/Math.min(1,zoom),(a.width-24)*1.82/n.id.length)}>{n.id}</text>
          </g>
        })}
        {edges.map((edge,i)=><path key={i} className="link" d={route(positions.get(edge.from),positions.get(edge.to))}
          markerEnd={`url(#${pane.id}systemArrow)`}/>)}
      </svg>
    </div>}
    <ol className="edge-legend" aria-label="Permitted relationships">
      {edges.map((e,i)=><li key={i}>
        <strong>{positions.get(e.from).index} → {positions.get(e.to).index} · {e.label}</strong>
        <span>{name(e.from)} → {name(e.to)}</span>
      </li>)}
    </ol>
  </>
}

function TextScene({shown,pane,choose}){
  return <div className="text-scene">
    <ol>{shown.nodes.map(n=><li key={n.id}>
      <button id={pane.id+'-event-'+n.id} aria-pressed={pane.place.selection===n.id}
        onClick={e=>select(pane,choose,n.id,e)}>{clock(n.at)} · {label(n)}</button>
      <p>{n.actor} · {n.local} / {n.reader}</p>
      {n.inputs&&<InputUse inputs={n.inputs}/>}
    </li>)}</ol>
    {shown.systems&&<Systems {...{shown,pane,choose}} textOnly/>}
    <pre>{shown.text}</pre>
  </div>
}
function SceneMap(props){
  const {camera,perspective}=props.pane.place
  if(camera==='text')return <TextScene {...props}/>
  if(perspective==='systems')return <Systems {...props}/>
  return <Timeline {...props}/>
}
export const Scene={Map:SceneMap,Inspector}
