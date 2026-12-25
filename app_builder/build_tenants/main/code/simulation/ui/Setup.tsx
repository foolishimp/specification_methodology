import {useLayoutEffect,useRef,useState} from 'react'
import {SlidersHorizontal,Undo2} from 'lucide-react'
import {selected,type start} from '../player.ts'
import {withCapacity} from '../projection.ts'
import {compareSetup,trySetup} from '../setup.ts'

type Player=ReturnType<typeof start>
type Props={state:Player,base:Player|null,pause:()=>void,begin:(pair:ReturnType<typeof trySetup>)=>void,back:()=>void}

export function Setup({state,base,pause,begin,back}:Props){
  const [open,edit]=useState(false)
  const [slots,choose]=useState('1')
  const [limit,enter]=useState('24')
  const [error,warn]=useState('')
  const button=useRef<HTMLButtonElement>(null)
  const previous=useRef(base)
  useLayoutEffect(()=>{
    if(previous.current!==base){
      button.current?.focus()
      previous.current=base
    }
  },[base])
  const bound=Number(limit)
  const valid=Number.isInteger(bound)&&bound>0&&bound<=64
  const missing=slots==='unknown'
  function change(){
    pause()
    choose('1');enter('24');warn('');edit(!open)
  }
  function startCopy(){
    if(!valid||missing)return
    try{
      const pair=trySetup(state,{slots:Number(slots),bound})
      edit(false)
      begin(pair)
    }catch{warn('This setup could not be verified. The starting run is unchanged.')}
  }
  if(base)return <button ref={button} onClick={back}><Undo2/>Return to starting setup</button>
  return <>
    <button ref={button} aria-expanded={open} onClick={change}><SlidersHorizontal/>{open?'Cancel setup':'Change setup'}</button>
    {open&&<div className="sy-trial sy-setup" role="group" aria-label="Builder setup">
      <strong>Try a different start</strong>
      <p>Keep your paused run. A fresh copy starts at tick zero with A active, B queued and no later answers.</p>
      <label className="sy-term">Concurrent slots
        <select value={slots} onChange={e=>choose(e.target.value)}>
          <option value="1">One slot</option><option value="2">Two slots</option><option value="unknown">Unknown</option>
        </select>
      </label>
      <label className="sy-term">Event limit
        <input type="number" min="1" max="64" step="1" value={limit} onChange={e=>enter(e.target.value)}
          onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();startCopy()}}}/>
      </label>
      <div role="status">
        {missing?<p className="sy-refusal">Supply the slot count before calculating eligibility.</p>:
          <p>{slots==='1'?'A holds the only slot.':'One slot is free while A is active.'} Each tick records one event.</p>}
        {!valid&&<p className="sy-refusal">Choose a whole number from 1 to 64.</p>}
        {error&&<p className="sy-refusal">{error}</p>}
      </div>
      <button className="sy-primary" type="button" disabled={!valid||missing} onClick={startCopy}>Start copy</button>
    </div>}
  </>
}

export function SetupComparison({base,trial}:{base:Player,trial:Player}){
  const {at,common,columns}=compareSetup(base,trial)
  const [a,b]=columns
  const captions=[base,trial].map(state=>{
    const v=withCapacity(selected(state),state.cursor)
    return (at===null?v.lines.at(-1):v.lines[at-1])?.text??v.reason
  })
  const change=[a.slots!==b.slots?'slots':null,a.bound!==b.bound?'event limit':null].filter(Boolean).join(' and ')
  return <section className="sy-compare" aria-label="Compare setups">
    <span className="sy-eyebrow">Starting conditions</span>
    <strong>{change?'Changed at tick 0 · '+change:'Same starting conditions'}</strong>
    <p>{at!==null?'First different event at tick '+at:common?
      'Visible events match through tick '+common+'.':'The two runs have no events in common yet.'}</p>
    <div>{columns.map(({slots,bound,tick,status},i)=><div key={i}>
      <b>{i?'Setup copy':'Starting run'} · {slots===1?'1 slot':slots+' slots'} · Limit {bound}</b>
      <p>{at!==null&&<>Tick {at} · </>}{captions[i]}</p>
      <small>Now at tick {tick} · {status==='limit'?'Stopped at the event limit':status==='eligible'?'B eligible':
        status==='held'?'Answer withheld':status==='decision'?'Owner needed':status==='released'?'Slot released':'B waiting'}</small>
    </div>)}</div>
  </section>
}
