import {prediction} from '../delivery/prediction.ts'
import type {VisibilityRule} from '../visibility.ts'
import type {Role} from '../delivery/run.ts'
import type {Visible} from './Terminal.tsx'

type Answer=ReturnType<typeof prediction>

function Result({answer,branch}:{answer:Answer,branch:boolean}){
  if(answer.status==='missing')return <p>{answer.needs==='event'?
    'No visible transfer yet. Advance to the next observation to test your prediction.':
    'No visible service entry yet. The recording time is still unknown.'}</p>
  if(answer.status==='conflict')return <>
    <strong>Conflicting accounts</strong>
    <p>Check the reported times before drawing a conclusion.</p>
    {answer.reports.map((r,i)=><p key={i}>{r.source} · {r.time} · Known at {r.known}</p>)}
  </>
  return <>
    {answer.status==='same'?<strong data-state="met">Matches at {answer.observed}</strong>:
      <strong data-state="late">First mismatch at {answer.first}</strong>}
    {answer.status==='different'&&<p>Predicted {answer.expected} · First visible at {answer.observed}</p>}
    <p>{branch?'Copy':'Original'} · Evidence available at {answer.established}</p>
  </>
}

type Props={view:Pick<Visible,'now'|'events'>,role:Role,branch:boolean,rule:VisibilityRule|null,
  choose:(next:VisibilityRule|null)=>void}

export function Prediction({view,role,branch,rule,choose}:Props){
  return <div className="sy-prediction" role="group" aria-label="Test a prediction">
    <div className="sy-eyebrow">Test a prediction</div>
    <p>When can the {role.toLowerCase()} first see the transfer?</p>
    <div className="sy-roles">
      {(['immediate','recording'] as const).map(r=>
        <button key={r} aria-pressed={rule===r} onClick={()=>choose(rule===r?null:r)}>
          {r==='immediate'?'At transfer':'At entry'}
        </button>)}
    </div>
    {rule&&<div role="status" className="sy-verdict" aria-atomic="true">
      <Result answer={prediction(view,rule)} branch={branch}/>
    </div>}
  </div>
}
