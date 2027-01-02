import {useState} from 'react'
import {Boxes,GripVertical,MousePointer2,RotateCcw,Settings,X} from 'lucide-react'
import {Floating} from './instruments.jsx'
import {range,saveTuning} from './tuning.mjs'

const sections={
  Levels:[['start','Start reveal'],['enter','Enter model'],['through','Drill through'],['fit','Fit target']],
  Speed:[['pinch','Pinch speed'],['wheel','Wheel speed'],['pan','Scroll pan speed'],
    ['step','Zoom step'],['duration','Transition time']],
  Limits:[['minimum','Minimum zoom'],['leaf','Maximum detail'],['margin','Edge margin']]
}
function Dial({name,label,tuning,change}){
  const [min,max]=range(tuning,name)
  const value=tuning[name],divisor=name==='minimum'?10:1
  const unit=name==='duration'?'ms':name==='margin'?'px':'%'
  const [draft,edit]=useState(null)
  const set=n=>change({[name]:Math.min(max,Math.max(min,Math.round(n)))})
  function commit(){
    if(draft!=null&&draft!==''&&Number.isFinite(+draft))set(+draft*divisor)
    edit(null)
  }
  return <div className="dial">
    <label>{label}
      <input type="range" aria-label={label} min={min} max={max} value={value} title={min/divisor+'–'+max/divisor+unit}
        aria-valuetext={value/divisor+unit} onChange={e=>set(e.target.valueAsNumber)}
        style={{'--fill':100*(value-min)/Math.max(1,max-min)+'%'}}/>
    </label>
    <span><input type="number" aria-label={label+' value'} min={min/divisor} max={max/divisor}
      value={draft??value/divisor} step={1/divisor} onChange={e=>edit(e.target.value)}
      onFocus={e=>e.target.select()} onBlur={commit}
      onKeyDown={e=>{
        if(e.key==='Enter'){e.preventDefault();e.currentTarget.blur()}
        if(e.key==='Escape'&&draft!==null){e.stopPropagation();edit(null)}
      }}/>{unit}</span>
  </div>
}

export function Tuning({front,raise,tuning,update,close,zoom,subject,shifted,local,clear,scroll,changeInput,motion,setMotion,
  detailMode,chooseDetail,deep,reset}){
  const [dock,setDock]=useState({left:false,wide:false})
  const [section,choose]=useState('Levels')
  const [note,report]=useState('')
  function change(patch){report('');update({...tuning,...patch})}
  return <Floating label="Advanced systems" variant="tuning" {...{dock,setDock,front,raise}}>
    <div className="tune-title" data-grip="">
      <GripVertical/><Settings/><strong>Advanced systems</strong>
      <button aria-label="Close tuning" title="Close · Escape" onPointerDown={e=>e.stopPropagation()}
        onClick={close} autoFocus><X/></button>
    </div>
    <div className="tune-body">
      <div className="tuning-scale"><span>{shifted?'Shift held':'Zoom target'}</span><b>{local?'Under pointer':'Canvas'} · {zoom}%</b></div>
      <div className="modes" role="group" aria-label="Zoom target">
        <button aria-pressed={!local} onClick={()=>change({scope:'canvas'})}><Boxes/>Canvas</button>
        <button aria-pressed={local} onClick={()=>change({scope:'pointer'})}><MousePointer2/>Under pointer</button>
      </div>
      <p className="tuning-hint">Tap Shift to switch. Hold Shift for one pinch or wheel roll on the other target.</p>
      {local||subject?<div className="tuning-hint">
        {subject?<><span>{subject.name}</span>
          <button onClick={clear}>Clear local zoom</button></>:<span>Pinch or wheel over a model, or focus it and use + or −.</span>}
        </div>:<p className="tuning-hint">Zoom the whole canvas around the pointer.</p>}
      <div className="tune-tabs" role="group" aria-label="Tuning controls">
        {Object.keys(sections).map(key=><button key={key} aria-pressed={section===key}
          onClick={()=>choose(key)}>{key}</button>)}
      </div>
      {section==='Levels'&&<>
        <label className="edge"><input type="checkbox" checked={tuning.freezeParent} disabled={deep||detailMode!=='Automatic'}
          onChange={e=>change({freezeParent:e.target.checked})}/>Freeze parent and drill through</label>
        <p className="guide">{deep?'Collapse operations to see model transitions.':
          detailMode!=='Automatic'?'Use Automatic detail to follow the zoom thresholds.':tuning.freezeParent?
          'Enter model stops the parent. Drill through stops each child. Pinch back to return.':
          'Enter opens a model. Drill through opens its children. Raise Fit target for higher thresholds.'}</p>
      </>}
      {section==='Speed'&&<label className="pick">Scroll input
        <select value={scroll} onChange={e=>{changeInput(e.target.value);report('')}}>
          <option value="auto">Auto</option><option value="mouse">Mouse</option><option value="trackpad">Trackpad</option>
        </select></label>}
      {sections[section].map(([name,label])=><Dial key={name} {...{name,label,tuning,change}}/>)}
      {section==='Speed'&&<>
        <label className="pick">Motion<select value={motion} onChange={e=>{setMotion(e.target.value);report('')}}>
          {['Automatic','Instant','Smooth'].map(m=><option key={m}>{m}</option>)}</select></label>
        <p className="guide">100% follows the device. Zoom step sets the buttons and + or − keys.</p>
      </>}
      {section==='Levels'&&<>
        <label className="pick">Drill depth<select value={tuning.depth} onChange={e=>change({depth:+e.target.value})}>
          <option value={0}>All levels</option>
          {Array.from({length:8},(_,i)=><option key={i} value={i+1}>{i+1} {i?'levels':'level'}</option>)}
        </select></label>
        {!deep&&detailMode!=='Automatic'&&<button className="restore-detail" onClick={()=>chooseDetail('Automatic')}>
          {detailMode} detail · Use Automatic</button>}
      </>}
      {section==='Limits'&&<>
        <label className="edge"><input type="checkbox" checked={tuning.bounded}
          onChange={e=>change({bounded:e.target.checked})}/>Keep detail in view</label>
        <p className="guide">The maximum applies to each model. Keep detail in view stops zoom sooner near an edge.</p>
      </>}
    </div>
    <footer>
      <button onClick={()=>{reset();report('Shipped settings restored in this pane.')}}><RotateCcw/>Reset tuning</button>
      <button className="primary" onClick={()=>report(saveTuning(tuning,motion,scroll)?
        'Defaults saved for new canvases on this device.':'Device storage unavailable. Tuning still applies here.')}>Save defaults</button>
      {note&&<p role="status">{note}</p>}
    </footer>
  </Floating>
}
