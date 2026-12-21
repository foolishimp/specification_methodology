import { ArrowLeft, ArrowRight, ChevronRight, Focus, Layers3, MousePointer2,
  PanelsTopLeft, RotateCcw, RotateCw, X } from 'lucide-react'
import { pinFor, type Key } from './contracts.ts'
import { get, publication } from './catalogue.ts'
import { Cutoff, Glyph, Manager } from './library.tsx'
import { Notice } from './dialogs.tsx'
import { StackScene } from './scene.tsx'
import { current, inspectedPlan, previewPin, type Props } from './state.ts'
import { ThemeToggle } from './theme.tsx'
import { evaluate, money, noteFor, pricingInput } from './trade.ts'

export const layers = [
  {title:'Settlement',keys:['case']},
  {title:'Review & controls',keys:['review','lock']},
  {title:'Computation',keys:['compute','amount']},
  {title:'Trade inputs',keys:['delivery','fixing','calendar']}
] as const

const descriptions=[
  'Bring the payable, its due date and the independent review together for one gas delivery.',
  'Check who can decide and when the preparer must release the case for review.',
  'Inspect the batch estimate and the calculation behind the proposed amount.',
  'Trace the delivered quantity, the eligible price and the next business day to their sources.'
]

function Camera({s,send}:Props){
  const angle=s.stack!.angle
  const rotate=(angle:number)=>send({type:'stackAngle',angle})
  return <div className="stack-camera" role="group" aria-label="Camera">
    <button aria-label="Rotate left" title="Rotate left" onClick={()=>rotate(angle-15)}><RotateCcw/></button>
    <output aria-label="Rotation">{Math.round(angle)}°</output>
    <button aria-label="Rotate right" title="Rotate right" onClick={()=>rotate(angle+15)}><RotateCw/></button>
    <button aria-label="Reset view" title="Reset view" onClick={()=>rotate(0)}><Focus/><span>Reset</span></button>
  </div>
}

function Models({s,send}:Props){
  const {selected,flat}=s.stack!
  const p=inspectedPlan(s)
  return <nav className="stack-models" aria-label="Layer models">
    {layers[selected].keys.map(key=>{
      const pin=pinFor(p,key),m=publication(pin)
      const active=flat&&s.pin.key===key
      return <button key={key} aria-current={active?'true':undefined}
        onClick={()=>send(flat?{type:'view',pin,section:s.section}:{type:'stackOpen',index:selected,pin})}>
        <Glyph id={key}/>
        <span><b>{m.title}</b><small>{m.id} · Rev {pin.rev}</small></span>
        <strong>{noteFor(key,p,p===s.plan?s.cursor:0)}</strong>
        {!flat&&<ChevronRight/>}
      </button>
    })}
  </nav>
}

function Telemetry({s,send}:Props){
  const p=inspectedPlan(s),r=evaluate(p)
  const preview=previewPin(s)
  return <section className="stack-telemetry" aria-label="G7 simulation">
    <div className="row">
      <h2>G7 <span>·</span> Gas delivery</h2>
      <span className="mono">Simulated</span>
    </div>
    <Cutoff s={s} send={send}/>
    <div aria-live="polite" aria-atomic="true">
      <dl>
        <div><dt>Amount · USD</dt><dd>{money(r.amount)}</dd></div>
        <div><dt>Due date</dt><dd>{r.due||'Unknown'}</dd></div>
      </dl>
      <div className="row stack-quote"><span>Eligible price</span><b>{r.quotation}</b></div>
      <small>{r.source&&r.source+' · '}{pricingInput(p)}</small>
      {r.gap&&<p className="warning">{r.gap}</p>}
      {!r.due&&<p className="warning">Missing calendar coverage blocks the payable.</p>}
      {preview&&<p className="stack-preview">{get(preview.key).title} Rev {preview.rev} preview · G7 uses Rev {current(s,preview.key).rev}.</p>}
    </div>
  </section>
}

function Overview({s,send}:Props){
  const {selected,angle}=s.stack!
  const {title,keys}=layers[selected]
  const open=(index:number)=>{
    const keys:readonly Key[]=layers[index].keys
    const key=keys.includes(s.pin.key)?s.pin.key:keys[0]
    send({type:'stackOpen',index,pin:pinFor(inspectedPlan(s),key)})
  }
  return <div className="stack-layout">
    <div className="stack-deck">
      <div className="stack-scene">
        <StackScene s={s} selected={selected} angle={angle}
          onSelect={index=>send({type:'stackSelect',index})} onOpen={open}
          onAngle={angle=>send({type:'stackAngle',angle})}/>
      </div>
      <div className="stack-controls">
        <span><MousePointer2/>Drag to rotate <i/> Select a layer, then open in 2D</span>
        <Camera s={s} send={send}/>
      </div>
    </div>
    <div className="stack-info">
      <section className="stack-detail" aria-label="Selected layer">
        <div aria-live="polite" aria-atomic="true">
          <div className="stack-label-row mono"><i/> Layer 0{selected+1} <span>/</span> {keys.length} {keys.length===1?'model':'models'}</div>
          <h2>{title}</h2><p>{descriptions[selected]}</p>
        </div>
        <Models s={s} send={send}/>
        <button className="btn primary" id="stack-2d" onClick={()=>open(selected)}><PanelsTopLeft/>Open in 2D <ArrowRight/></button>
      </section>
      <Telemetry s={s} send={send}/>
    </div>
  </div>
}

export function Stack({s,send}:Props){
  const {selected,flat}=s.stack!
  return <div className={'stack-shell'+(flat?' stack-flat':'')} data-layer={selected}>
    <header className="stack-bar">
      {flat?<button className="btn" id="stack-back" onClick={()=>send({type:'stackBack'})}><ArrowLeft/>Back to 3D stack</button>:
        <div className="stack-title"><span><Layers3/></span><h1 tabIndex={-1} id="heading">World model stack</h1></div>}
      <span className="stack-caption">{flat?'2D  /  '+layers[selected].title:'4 layers  /  8 peer models'}</span>
      <div className="stack-actions">
        <ThemeToggle/>
        <button className="btn" aria-label="Exit stack" title="Exit stack" onClick={()=>send({type:'stackExit'})}>
          <X/><span>Exit stack</span>
        </button>
      </div>
    </header>
    <main className={flat?'content':''}>
      {!s.modal&&<Notice s={s} send={send}/>}
      {flat?<><section className="stack-sheet">
        <div className="stack-label-row mono"><i/>Layer 0{selected+1} <span>/</span> {layers[selected].title}</div>
        <Models s={s} send={send}/>
      </section>
      <Manager s={s} send={send}/></>:<Overview s={s} send={send}/>}
    </main>
  </div>
}
