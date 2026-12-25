import {useLayoutEffect,useRef,useState} from 'react'
import {save,type start} from '../player.ts'
import {change,copyRun,diagnostic} from '../upgrade.ts'

type Player=ReturnType<typeof start>
export type VersionProps={
  state:Player,working:boolean,pause:()=>void,begin:(copy:Player)=>void,back:()=>void
}

export function Versions({state,working,pause,begin,back}:VersionProps){
  const [unit,select]=useState<string>('concurrent slots')
  const [error,warn]=useState('')
  const summary=useRef<HTMLElement>(null),button=useRef<HTMLButtonElement>(null)
  const wasWorking=useRef(working)
  useLayoutEffect(()=>{
    if(working!==wasWorking.current)(working?button:summary).current?.focus()
    wasWorking.current=working
  },[working])
  const from=state.original.implementation
  const {target,refusal,paths}=change(from,unit)
  const info=diagnostic(state)
  const status=<p>{from.id} · {from.digest.slice(0,12)} · {info?info.remaining+' ticks remaining':'No budget diagnostic'}</p>
  function attempt(){
    try{
      const next=copyRun(save(state),state.original.plan,target,unit)
      warn('')
      begin(next)
    }catch{warn('The replay check failed. Your starting run is unchanged.')}
  }
  if(working)return <div className="sy-trial">
    <strong>Working in a copy</strong>
    <div role="status">{status}</div>
    <p>Replay matched when copied. Save any changes before returning.</p>
    <button ref={button} onClick={back}>Return to starting run</button>
  </div>
  return <details onToggle={e=>{if(e.currentTarget.open)pause()}}>
    <summary ref={summary}>Runner versions</summary>
    <div className="sy-trial">
      {status}
      <p>Try {target.id} · {target.digest.slice(0,12)}. Only the budget diagnostic changes. Replay both timelines before switching.</p>
      <label className="sy-term">Capacity unit
        <select value={unit} onChange={e=>{select(e.target.value);warn('')}}>
          <option value="concurrent slots">Concurrent slots</option>
          <option value="starts/hour">Starts per hour</option>
        </select>
      </label>
      <div aria-live="polite">
        {paths.map((p,i)=><p key={i}>{p.join(' → ')}</p>)}
        {refusal&&<p className="sy-refusal">{refusal}</p>}
      </div>
      {error&&<p role="alert">{error}</p>}
      <button disabled={!!refusal} onClick={attempt}>Try {target.id} in a copy</button>
    </div>
  </details>
}
