import {useDialog} from './useDialog.ts'
import {useLayoutEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {ArrowLeft,Route} from 'lucide-react'
import type {Run} from '../contract.ts'
import type {Evidence,Topic} from '../inspection/evidence.ts'
import {selection} from '../inspection/selection.ts'
import type {View} from './Factory.tsx'

const labels:Record<Topic,string>={
  queue:'Queue evidence',selection:'Selection rule',capacity:'Slot input',limit:'Capacity rule',parallel:'Parallel work',
  checks:'Checks',standing:'Standing answer',answer:'Owner decision',assessment:'Assessment',finish:'Completion rule',
  authority:'Method authority'
}
const groups:[string,Topic[]][]=[
  ['B · Queue',['queue','selection','capacity','limit','parallel']],
  ['A · Decision',['checks','standing','answer','assessment']],
  ['After review',['finish','authority']]
]
function why(v:View){
  switch(v.status){
    case 'eligible':return v.used?'B is eligible with a spare slot. A still holds its own.':'B is eligible. The trial stops before work starts.'
    case 'released':return 'The slot is free. Selection is the next simulated event.'
    case 'requirements':return 'A holds the slot. The revised requirements need a fresh answer before checks can resume.'
    case 'decision':return 'B waits for the slot. A needs an owner’s answer, then completion and release.'
    case 'held':return 'B waits for the slot. The owner withheld the answer, so A stays open.'
    case 'accepted':return 'The owner answered for A. Completion and release still have to occur before B can start.'
    case 'completed':return 'A finished. B still needs the scheduler to release the slot and check eligibility.'
    case 'limit':return v.lines.at(-1)!.text+' The experiment reached its event limit. No further selection was observed.'
    default:return v.reason+' A still needs a decision on the checked result.'
  }
}
type Props={run:Run,view:View,proof:Evidence,pause:()=>void,branch:boolean,setup:boolean}

function SlotTest({run,value,choose}:{run:Run,value:number|null,choose:(v:number|null)=>void}){
  const result=selection(run,value)
  return <div className="sy-slot-test">
    <label className="sy-term">Active limit
      <select value={value??'unknown'} onChange={e=>choose(e.target.value==='unknown'?null:Number(e.target.value))}>
        <option value="1">One slot</option>
        <option value="2">Two slots</option>
        <option value="unknown">Unknown</option>
      </select>
    </label>
    <div role="status">
      <strong data-known={result.known}>{!result.known?'Cannot calculate selection. Supply '+result.missing+'.':
        result.eligible?'B is eligible with A still active.':'B waits. A occupies the only slot.'}</strong>
      {result.known&&<p>{result.trial.implementation.id} · One step from the initial state. {result.eligible?
        'This tests eligibility only. Parallel work is deferred.':'A completes its checks. No owner has answered.'}</p>}
    </div>
  </div>
}

function Inspection({run,view:v,proof,branch,setup,done}:Omit<Props,'pause'>&{done:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const [path,visit]=useState<Topic[]>(['queue'])
  const [value,choose]=useState<number|null>(run.plan.capacity.value)
  const topic=path[path.length-1],item=proof.items[topic]
  const {model,revision,item:id}=item.ref
  useLayoutEffect(()=>{dialog.current?.showModal()},[])
  function go(next:Topic){
    if(next===topic)return
    visit(previous=>[...previous.slice(-31),next])
  }
  return createPortal(<dialog ref={dialog} className="sy sy-proof" aria-label="Trace ticket B"
    onClose={e=>{e.stopPropagation();done()}}>
    <div className="sy-proof-head">
      <div><div className="sy-eyebrow">{branch?'Branch':setup?'Setup copy':'Original'} · Paused at tick {v.tick}</div><h2>Trace ticket B</h2></div>
      <button onClick={()=>dialog.current?.close()}>Return to run</button>
    </div>
    <p className="sy-why">{why(v)}</p>
    <div className="sy-proof-body">
      <nav aria-label="Evidence path">
        {groups.map(([name,topics])=><div key={name}>
          <div className="sy-eyebrow">{name}</div>
          {topics.map(t=><button key={t} aria-pressed={topic===t} onClick={()=>go(t)}>{labels[t]}</button>)}
        </div>)}
      </nav>
      <section aria-label="Selected evidence">
        <button disabled={path.length===1} onClick={()=>visit(history=>history.slice(0,-1))}><ArrowLeft/>Back one source</button>
        <div aria-live="polite" aria-atomic="true">
          <p className="sy-ref">{model}@{revision}/{id}</p>
          <h3>{item.title}</h3>
          <strong>{item.basis} · {item.kind}</strong>
          <p>{item.summary}</p>
        </div>
        {topic==='queue'&&<p>The measured functions come from Builder W52B. The event sequence is a local simulation. Inspect the slot input to try a different limit.</p>}
        {topic==='capacity'&&<SlotTest run={run} value={value} choose={choose}/>}
        {topic==='answer'&&<p>{v.standing?'The requirements answer stands. Acceptance is a separate decision for the current result.':
          'The changed requirements need a new answer. Earlier acceptance cannot cover this result.'}</p>}
        {topic==='checks'&&<p>The simulation assumes a passing check. The recorded progress examples alone cannot prove a pass.</p>}
        {topic==='finish'&&<p>Successful reconciliation is an assumption in this trial. No merge is attempted.</p>}
        {(topic==='assessment'||topic==='authority')&&<><p className="sy-ref">{item.evidence[0].source}</p><p>A simulated choice grants no authority to act.</p></>}
        <details key={topic}>
          <summary>Recorded evidence</summary>
          {item.evidence.map((row,i)=><div key={i}>
            <b>{row.title}</b><p>{row.detail}</p><p className="sy-ref">{row.source}</p>
          </div>)}
        </details>
        <p className="sy-ref">Builder · revision 2 · {proof.review.slice(0,12)}</p>
      </section>
    </div>
  </dialog>,document.body)
}

export function TraceB({pause,...props}:Props){
  const {visit,opener,begin,done}=useDialog()
  return <>
    <button ref={opener} aria-haspopup="dialog" onClick={()=>{pause();begin()}}><Route/>Trace B</button>
    {visit&&<Inspection key={visit} {...props} done={done}/>}
  </>
}
