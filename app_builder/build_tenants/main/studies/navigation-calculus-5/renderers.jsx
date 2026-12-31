import React from 'react'
import {Mountain,Workflow,ChevronRight,Activity,CornerDownRight} from 'lucide-react'
import {drawings,motions,route,structure} from './presentation.mjs'

export function DrawingTools({style,change,list}){
  return <div className="drawingTools">
    <div className="drawingGroup" role="group" aria-label="Canvas renderer">
      {drawings.map((drawing,i)=>{
        const Icon=[Mountain,Workflow,Activity][i]
        return <button key={drawing} aria-label={drawing} aria-pressed={!list&&style.drawing===drawing}
          onClick={()=>change({drawing})}><Icon/>{drawing}</button>
      })}
    </div>
    <label className="motionChoice"><span>Motion</span>
      <select aria-label="Camera motion" title="Smooth respects reduced motion" value={style.motion}
        onChange={e=>change({motion:e.target.value})}>{motions.map(m=><option key={m}>{m}</option>)}</select>
    </label>
  </div>
}

// Static relief follows the atlas. The lights and contours encode no events.
export function Relief({places,origin,scale}){
  if(scale>=2.6)return null
  return <svg className="relief" aria-hidden="true" viewBox="-730 -490 1460 980"
    style={{left:origin.x,top:origin.y,width:1460*scale,height:980*scale,opacity:Math.min(1,(2.6-scale)/1.15)}}>
    <defs>
      <pattern id="ripples" width="68" height="38" patternUnits="userSpaceOnUse">
        <path d="M4 4h13m4 0h3m16 22h18m-6 3h8" stroke="#8de9e0" opacity=".13"/>
      </pattern>
      <radialGradient id="inlet"><stop stopColor="#248187" stopOpacity=".48"/><stop offset="1" stopColor="#0b3448" stopOpacity="0"/></radialGradient>
    </defs>
    <ellipse cx="187" cy="-158" rx="530" ry="335" fill="url(#inlet)"/>
    <path d="M-47 -381L461 -355 590 -137 393 -83 275 -131 217 -84 64 -139 -81 -321Z" fill="url(#ripples)"/>
    {places.map(({x,y,n},i)=>
      <g key={i} transform={'translate('+x+' '+y+')'}>
        {[1,1.12,1.33,1.58].map((k,j)=><path key={k} transform={'scale('+k+')'}
          d="M-107 -29Q-75 -62 -9 -62T92 -40L111 -18Q146 9 99 38L44 61Q22 75 -18 72L-95 49Q-152 25 -107 -29Z"
          stroke={n.colour} fill={j?'none':n.skin==='farm'?'#46675a':'#27545b'}
          opacity={j?.2-j*.038:.26} strokeDasharray={j===3?'3 6':undefined}/>)}
      </g>)}
  </svg>
}

export function Link({drawing,entry,bright,colour,ports,obstacles}){
  const {s,t,edge,opacity,a,b}=entry
  const input=edge.kind==='input'
  if(drawing==='Process'){
    const from=ports.get(a),to=ports.get(b)
    if(!from||!to)return null
    const r=route(from,to,obstacles)
    if(!r)return null
    return <g className="binding" data-kind={edge.kind} data-from={a.id} data-to={b.id}
      fill={bright?'#1859bc':input?'#08746a':'#526980'} opacity={opacity*(bright?1:.86)}>
      <path d={r.path} fill="none" stroke={bright?'#1859bc':input?'#08746a':'#526980'}
        strokeWidth={bright?2.25:1.5} strokeDasharray={input?undefined:'5 3'}/>
      <path d="M0 0L-7 -4V4Z" transform={'translate('+r.tip.x+' '+r.tip.y+') rotate('+r.angle+')'}/>
    </g>
  }
  if(drawing==='Operations')return <path d={'M'+s.x+' '+s.y+'L'+t.x+' '+t.y} stroke={bright?colour:'#4b838c'}
    opacity={opacity*(bright?.95:.52)} strokeDasharray={input?undefined:'2 4'} strokeWidth={bright?2:1.5}/>
  const path='M'+s.x+' '+s.y+' Q'+((s.x+t.x)/2+(t.y-s.y)*.13)+' '+((s.y+t.y)/2+(s.x-t.x)*.13)+' '+t.x+' '+t.y
  return <g opacity={opacity} fill="none">
    <path d={path} stroke="#061321" strokeWidth="8" opacity=".8"/>
    <path d={path} stroke={bright?colour:'#55849b'} strokeWidth="5" opacity={bright?.65:.4}/>
    <path d={path} stroke={bright?'#fff4bf':'#a1d1e3'} strokeWidth={bright?1.7:1.15} strokeDasharray={input?undefined:'5 5'}/>
  </g>
}

export function Instrument({drawing,n,title,result,width,height,Glyph}){
  const process=drawing==='Process'
  const large=width>=128&&height>=101
  const counts=structure(n)
  const scope=result?.scope
  // Keep amounts whole. The accessible description carries the full reading.
  const amount=String(result?.value).match(/^USD [0-9,.]+(?= · )/)?.[0]
  const summary=amount??result?.value
  const showReading=result&&height>=60&&width>=76
  const small=width<76||height<60
  const head=<span className="instrumentTitle">{!small&&<Glyph/>}<strong>{title}</strong>
    {large&&n.children.length>0&&<ChevronRight/>}</span>
  if(!large){
    const structural=!result||result.structural
    const cue=structural? n.children.length+' '+(n.children.length===1?'place':'places')
      :result.standing.split(' · ')[0]
    const value=!structural&&!scope&&summary.length<=Math.floor((width-12)/7)?summary:null
    return <>{head}
      {!small&&<span className="instrumentReading" data-kind={result?.kind}>
        {cue.length<=Math.floor((width-10)/5.5)&&<small>{cue}</small>}
        {value&&<b>{value}</b>}
      </span>}
    </>
  }
  if(process)return <>
    {head}
    {showReading?<span className="instrumentReading" data-kind={result.kind}>
      <small>{result.standing}</small><b>{summary}</b>
    </span>:!small&&<span className="refCount">{large?n.kind+' · ':''}{counts}</span>}
  </>
  return <>
    {head}
    {large&&result.structural?<span className="totals">
      <span><b>{n.children.length}</b> Places</span><span><b>{n.links.length}</b> Links</span>
    </span>:showReading&&<span className="instrumentReading" data-kind={result.kind}>
      {large&&result.scope&&<span className="scopeName"><CornerDownRight/>{result.scope}</span>}
      <small>{result.standing}</small>
      <b>{summary}</b>
    </span>}
    {height>=148&&width>=170&&<span className="refCount">{result.structural?result.standing:counts}</span>}
  </>
}
